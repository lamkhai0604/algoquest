# Chat Service

## Learning objectives

- Apply the full design routine to a chat service: direct chats and groups, delivered to phones over open connections.
- Give every conversation one order with a sequence number from one writer, and say why phone clocks, server clocks and one global counter fall short.
- Design reconnect and catch-up: a last-seen number per conversation, gap and duplicate rules, and a reconnect window with a random delay, sized from connection and read limits.
- Record sent, delivered and read with one "up to" marker per user and conversation, and say how many writes that saves.

### Key terms

- **Conversation.** A direct chat of two people or a group. Its messages form one ordered list.
- **Connection gateway.** A server that holds the open connections (WebSocket, SD 5) of many phones and passes messages between them and the chat service.
- **Sequence number.** The number 1, 2, 3, … that the one writer owning a conversation gives to each of its messages. Every device sorts the conversation by it.
- **Client message ID.** A unique ID that the sending app creates before its first attempt. The server stores it with the message, so a retry is recognised and no second copy is made (an idempotency key, SD 7).
- **Presence store.** A cache that maps a user to the gateway holding their connection. A missing or old entry means "probably offline".
- **Catch-up.** After a reconnect, the app asks, for each conversation, for the messages after the last sequence number it has.
- **Gap.** A message whose number is more than one above the last one the device has. The device fetches the missing numbers before showing it.
- **Receipts.** _Sent_: the server has stored the message. _Delivered_: it reached the recipient's device. _Read_: the recipient has seen it. They are kept as two numbers per user and conversation: the delivered number, the highest number such that the device holds every message up to it, and the **read marker**, the highest number the user has been shown. The rule for read is a product rule: opening a conversation shows its newest messages and marks everything up to the newest as read. A marker only moves forward.
- **Reconnect storm.** Many phones reconnecting at once after a gateway fails. A random delay (jitter, SD 7) spreads them out.

## Problem hook

A chat app orders messages by the time on each phone. One friend's phone clock is 3 seconds fast. She writes a question, and a friend whose clock is right answers it 1 second later. The answer carries a time stamp 2 seconds earlier than the question, so on every screen the answer appears above the question. A tunnel then cuts one phone's connection. After reconnecting, the app asks for "messages since 9:41" by its own clock and misses two. The server had also marked every message "delivered" as soon as it wrote it to the dead connection, so the sender sees two ticks for messages the friend never got. Last, a gateway restarts and 100,000 phones reconnect in the same second.

These are four problems: one order, no loss or copy across reconnects, honest receipts, and reconnects that the system survives. The design question is which numbers and which stored marks solve each one.

## Intuition

Think of a shared logbook for a family trip. One clerk numbers every line as it is written: line 41, line 42. The numbers belong to the book, not to anyone's watch, so everyone reads the lines in the same order. A relative who was away asks the clerk for "everything after line 41" and does not read the whole book. Each reader keeps a bookmark at the last line they have read; the book does not need a stamp on every line to know how far each person got. If a line is copied twice by mistake, the number shows it.

**A link to earlier levels.** WebSocket, cursors and which HTTP methods are idempotent come from SD 5; replication and failover from SD 6; queues, at-least-once delivery, idempotency keys and retries with jitter from SD 7; partitioning by a key from SD 8; reliability and timeouts from SD 11; push notices to offline users from SD 18.

## When to use

- **A sequence number per conversation:** whenever everyone in a conversation must see the same order and the app must notice a missing message. It needs one writer per conversation, so partition by conversation ID.
- **Store first, then push:** whenever the answer to the sender means "kept". The open connection is only the fast path; the store is the truth, and a phone that missed a push finds the message there.
- **Catch-up by number:** whenever phones go offline and come back, which is always.
- **"Up to" markers for receipts:** whenever many messages share one state, such as delivered or read.
- **A reconnect window with a random delay:** whenever one failure can disconnect thousands of phones at once.

## Template code

There is no code in this level. Apply the **routine** with these questions for a chat service:

```text
1. Requirements: one-to-one and groups (largest size), same order on
   every device, delivery time to an online recipient, catch-up after
   a failure, receipts, and what is out of scope.
2. Estimates: connections -> gateways, messages per second -> writers,
   deliveries per group message, storage per day, reconnect load,
   receipt writes.
3. API: send(conversation, clientMessageId, text) returning a number;
   fetch(conversation, afterNumber); markDelivered and markRead
   (conversation, upToNumber); a message event pushed on the connection.
4. Data model: messages keyed by (conversation, number) with a unique
   (conversation, client message ID); receipts as two numbers per user
   and conversation; a presence store; the last number on each device.
5. High-level design: phone -> gateway -> chat service (partitioned by
   conversation) -> replicated message store; presence lookup -> the
   recipient's gateway -> phone; offline users -> notification service.
6. Deep dive: ordering, catch-up and the reconnect window, receipts.
7. Failures: a gateway lost, a writer lost, a stale presence entry, the
   store overloaded by catch-up.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions: 100 million daily users, 20 million of them connected at peak, each sending 40 messages a day; a gateway that holds 100,000 connections; a chat partition that numbers and stores 5,000 messages per second; a stored message of 250 bytes; peaks 3 times the average.

**Connections.** 20,000,000 ÷ 100,000 = 200 gateways, so 201 or more to survive the loss of one.

**Messages.** 100,000,000 × 40 = 4 billion a day; 4,000,000,000 ÷ 100,000 seconds = 40,000 per second on average, and 3 × 40,000 = 120,000 at peak. One partition handles 5,000, so 120,000 ÷ 5,000 = 24 partitions at least; 32 leave room.

**Storage.** 4,000,000,000 × 250 bytes = 1 TB a day, about 365 TB a year.

**Groups.** A message in a group of 500 is one write and up to 499 deliveries: a push for each member who is online, and the store for the others.

**Reconnects.** If 100,000 phones reconnect in the same second, that is 100,000 attempts in that second. With a random delay of 0 to 20 seconds it is 100,000 ÷ 20 = 5,000 per second on average; the random delay smooths the load but does not cap any one second, so a guarantee needs queues and limits as well (see the worked example).

**Receipts.** A user opens a conversation with 150 unread messages. Under the rule that opening marks everything up to the newest as read, one flag per message is 150 writes and one read marker is 1 write.

| Order by                | How                                          | Fails when                                                                                              |
| ----------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Phone clock             | each phone stamps its message                | clocks differ by seconds, so a reply can sort above the message it answers                              |
| Server clock            | the server stamps each message on arrival    | two servers' clocks differ, so close messages can swap, and a missing message leaves no trace           |
| Number per conversation | one writer per conversation gives 1, 2, 3, … | one conversation sends faster than one writer can number, or a new writer after a failure restarts at 1 |

## Common mistakes

- **Ordering by the phone's clock.** A fast or wrong clock puts a message in the past. Order by the sequence number.
- **One global counter for every conversation.** Every message of every conversation then depends on one component, and a phone cannot tell a missing message from a number used elsewhere. Number per conversation.
- **Treating the open connection as the truth.** A write to a connection that has silently died proves nothing. Store the message first, mark "delivered" only when the device reports it, and let a phone that missed a push find the message in the store.
- **Answering the sender before the message is stored.** The sender is told "sent", the writer fails, and the message is gone. Answer after the store has the message, including its copy on a second node.
- **A retry with no ID.** If the answer is lost, the app sends again and the conversation shows the message twice. Give each message a client message ID before the first attempt.
- **One receipt record per message.** Opening a conversation with 150 unread messages would write 150 records. Keep one "up to" number.
- **Catching up by time.** "Everything since 9:41" depends on clocks. Catch up by the last sequence number the device has.

## Edge cases

- **The answer to the sender is lost.** The app sends again with the same client message ID. The server finds the message already stored for that conversation and ID, and answers with the same number. One copy exists.
- **A gap.** A device has number 41 and receives 44. It fetches 42 and 43 from the store before showing 44. A message whose number the device already has is ignored.
- **A writer fails.** The replica takes over. First it reads the highest stored number of each conversation it now owns and continues after it, and the old writer is fenced (SD 6) so it cannot store anything more and its writes without a second copy are dropped. A number that was never stored was never pushed or answered, because storing comes first, so the new writer can safely give it to the next message. The numbers of a conversation therefore have no holes, and the unread count is the latest number minus the read marker.
- **Several devices.** Each device keeps its own last number per conversation. The read marker belongs to the user, so reading on one device clears the unread count on the others.
- **A late or repeated report.** The server keeps the larger of the stored marker and a new report, so a delayed smaller report changes nothing. A device reports delivered only up to the highest number below which it holds every message; a gap holds the number back until it is filled.
- **An offline recipient or an old presence entry.** The message is stored, so nothing is lost. If the user has no connection, the notification service (SD 18) sends a push notice through the phone's own push channel (APNs or FCM). Push is best effort: the provider may store the notice for a while and deliver it later, but it can expire, so the stored message, not the notice, is what the app relies on when it opens and catches up.
- **A very large group.** Per-person receipts do not scale to thousands of members; show them only up to a stated group size. The read marker is still kept for the unread count.
- **Edits and deletes.** An edit changes the stored message and keeps its number, and a deleted message is replaced by a "deleted" marker, so neither adds a number nor leaves a hole.

### Extension (optional): typing indicators and presence

"Typing…" and "last seen" are not stored. A typing event goes through the connection only, and the app limits how often a phone sends one; a lost event does no harm because the next one replaces it. Presence comes from the connection and its heartbeat, so it can be a few seconds old.

## Worked example

**Problem:** Design the messaging of a family and friends messenger. 10 million daily users, 2 million connected at peak, one device each. Users send 30 messages a day: 300 million a day, about 3,000 per second on average; measured peak: 9,000 per second. A stored message is about 300 bytes. Groups have at most 500 members; the busiest group gets at most 20 messages per second at peak, and 40% of its members are online. A gateway holds at most 50,000 connections, accepts 1,000 new connections per second, pushes at most 3,000 messages per second to its phones, and notices a lost connection within 5 seconds. Measured at peak: 40,000 pushes per second in total, and the busiest gateway pushes at most 1,500 per second; the work of a lost gateway spreads evenly over the others. A chat partition numbers and stores at most 3,000 messages per second, measured; with conversations placed by a hash of their ID, the busiest partition takes at most 1.4 times the average. The write is copied to a second node before the sender gets the answer, which takes about 30 ms. The message store answers 40,000 range reads per second, of which normal traffic uses 8,000. After a gateway failure, the reconnecting phones together needed 150,000 range reads (measured). Gateways queue connection attempts above their accept rate and serve them in order, and the store queues range reads above its spare capacity, so a queue is never longer than the whole burst. A message must reach an online recipient within 500 ms when its presence entry is fresh and no failure is in progress: the network from the sender to its gateway takes up to 60 ms, the hop from gateway to chat service 20 ms, numbering and storing 30 ms, the presence lookup 2 ms, the hop to the recipient's gateway 5 ms, and the network to the device up to 150 ms. After a gateway failure, every phone must be caught up within 30 seconds, including 5 seconds to notice the failure and 2 seconds of catch-up once its reads are served. Receipts: sent, delivered and read, shown per person in conversations of up to 20 members; opening a conversation shows its newest messages and marks everything up to the newest as read. The receipt store takes 20,000 writes per second; measured peak: 9,000 read-marker writes per second and 5,000 delivered-marker writes per second; users have on average 10 unread messages when they open a conversation. Design the messaging.

**Solution:**

1. **Requirements.** (F1) Send and receive text in direct chats and groups of up to 500. (F2) Every device shows a conversation in the same order. (F3) After a reconnect, a phone catches up with no loss and no copy. (F4) Sent, delivered and read receipts. (N1) An online recipient with a fresh presence entry gets a message within 500 ms when no failure is in progress. (N2) After a gateway failure, every phone is caught up within 30 seconds. (N3) A message is not lost once its sender has the answer, and a retry never creates a second copy. Out of scope: attachments, calls, search, encryption.
2. **Estimates.** Gateways: 2,000,000 ÷ 50,000 = 40, so 41 or more to survive the loss of one; take 44. Pushes: the busiest gateway pushes at most 1,500 per second, and a lost gateway adds at most 1,500 ÷ 43 ≈ 35 to each of the others, so about 1,535, within 3,000. Messages: peak 9,000 ÷ 3,000 = 3 partitions at least; take 6, so the average is 1,500 per second and the busiest partition takes at most 1.4 × 1,500 = 2,100, within 3,000. The busiest group's 20 messages per second is far below one partition's 3,000, so one writer per conversation is enough; its 20 × 500 × 40% = 4,000 pushes per second are part of the measured 40,000. Storage: 300,000,000 × 300 bytes = 90 GB a day. Delivery time: 60 + 20 + 30 + 2 + 5 + 150 = 267 ms, within 500, under the stated healthy conditions. Reconnects: at most 2,000,000 ÷ 44 ≈ 45,500 phones per gateway, under 50,000, so a failure drops at most 50,000. The 43 other gateways accept 43 × 1,000 = 43,000 per second, so a connection waits in the queue for at most 50,000 ÷ 43,000 ≈ 1.2 seconds. Spare reads are 40,000 − 8,000 = 32,000 per second, so a read waits for at most 150,000 ÷ 32,000 ≈ 4.7 seconds. With a random delay of at most W seconds, the worst case is 5 + W + 1.2 + 4.7 + 2 seconds, within 30 for W up to 17. For the average read rate to stay within the spare reads, 150,000 ÷ W must be at most 32,000, so W is at least 4.7: at least 5 seconds. Choose 10: averages of 5,000 connections and 15,000 reads per second, and a worst case of 5 + 10 + 1.2 + 4.7 + 2 ≈ 23 seconds. Receipts: 9,000 + 5,000 = 14,000 writes per second, within 20,000; one flag per message would make 9,000 × 10 = 90,000 read writes per second alone.
3. **API.** `send(conversationId, clientMessageId, text)` returns the number. `fetch(conversationId, afterNumber, limit)`. `markDelivered(conversationId, upToNumber)` and `markRead(conversationId, upToNumber)`. The server pushes `message(conversationId, number, text)` on the connection.
4. **Data model.** `messages(conversation_id, number, client_message_id, sender, created_at, text)` with the key (conversation_id, number) and a unique (conversation_id, client_message_id); `receipts(conversation_id, user_id, delivered_up_to, read_up_to)`, where an update keeps the larger value; a presence store from user to gateway; each phone keeps its last number per conversation.
5. **High-level design.** Phone → gateway → chat service, chosen by a hash of the conversation ID → replicated message store. The chat service looks up the recipient's gateway in the presence store and sends the message there; the gateway pushes it to the phone. For a user with no connection, a push notice goes through the notification service (SD 18).
6. **Deep dive.** _Ordering:_ the partition that owns a conversation gives each new message `last number + 1`, stores it with the copy on a second node, and then answers the sender and pushes it. A send with a client message ID that is already stored gets the same number back. _Catch-up:_ a phone sends its last number for each conversation, the server compares each with the conversation's latest number, and the phone fetches `after last number` in pages of 100 for each conversation that has more. Live pushes during catch-up are applied by number: next number, show; higher, fetch the gap; already held, ignore. _Reconnect:_ a phone that loses its connection waits a random 0 to 10 seconds, then reconnects; the queues and the delay together give the bounds in step 2. _Receipts:_ sent when the store answers; delivered when the device reports the highest number below which it holds every message, at most once per second per conversation; read when the user opens the conversation, as a single read marker set to the newest number shown. Both markers only move forward. Per-person receipts are shown only in conversations of up to 20 members.
7. **Failures.** If a gateway is lost, its phones reconnect within the 10-second window and catch up, at worst about 23 seconds, within 30 (N2). If a partition node is lost, its replica reads the highest stored number of each conversation and continues after it, with the old node fenced; a number that was never stored is reused safely. If a presence entry is old, the push fails, the message stays stored and the phone catches up; the 500 ms target then does not apply, which is why it is stated for fresh entries. If catch-up load rises, the read queue and the window keep it within 32,000 reads per second.
8. **Summary.** F1 and F2 by one writer per conversation and numbers; F3 by client message IDs, catch-up by number and the gap rule; F4 by two markers per user and conversation; N1 by 267 ms of measured steps; N2 by queues, a 10-second window and about 23 seconds in the worst case; N3 by storing, with a copy on a second node, before answering.

**Answer:** One writer per conversation, chosen by a hash of the conversation ID, gives each message a sequence number and stores it with a second copy before answering the sender; a client message ID makes retries safe. Phones catch up by asking for messages after their last number, fix gaps by number, and reconnect after a random delay of up to 10 seconds, which keeps the average load within the limits and finishes within about 23 seconds even in the worst case. Delivered and read are two "up to" numbers per user and conversation, 14,000 writes per second instead of about 90,000.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why not order messages by the phone's clock or the server's clock, and what does a sequence number per conversation give?
2. Why does the design store a message before answering the sender, and what does the client message ID do when the answer is lost?
3. A phone has number 41 of a conversation and receives 44. What does it do, and how does a phone catch up after being offline?
4. At peak, 120,000 messages arrive per second and one partition handles 5,000. How many partitions are needed, and why is one writer per conversation enough?
5. After a gateway fails, 100,000 phones reconnect. Why a random delay, what decides how long the window may be, and what makes the 30-second target hold?
6. Why keep a read marker instead of one flag per message, what product rule makes it correct, and what does reading on one device do for the user's other devices?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A phone's clock can be seconds off, so a reply can sort above the message it answers, and two servers' clocks differ too, so close messages can swap and a missing one leaves no trace. One writer per conversation gives 1, 2, 3, …: everyone sorts the same way, and a jump in the numbers shows a missing message (Complexity table; Common mistakes).
2. If the writer failed after answering but before storing, the message would be gone, so the answer comes after the store has it, with its copy on a second node. When the answer is lost, the app sends again with the same client message ID; the server finds the stored message and returns the same number, so there is one copy (Common mistakes; Edge cases).
3. It fetches 42 and 43 before showing 44, and ignores a message whose number it already has. After being offline, it sends its last number for each conversation, and the server returns what comes after, instead of asking by time (Key terms; Edge cases; Worked example, step 6).
4. 120,000 ÷ 5,000 = 24 partitions at least; 32 leave room. A conversation sends far fewer than 5,000 messages per second, so one writer per conversation can number all of them (Complexity).
5. 100,000 attempts in one second would overload the gateways that remain; a random delay of 0 to 20 seconds gives 100,000 ÷ 20 = 5,000 per second on average. The delay smooths the load but caps no single second, so the guarantee comes from queues at the gateways and the store, which bound each wait (1.2 and 4.7 seconds in the example), plus the longest delay. The window must be long enough that the average read rate stays within the spare reads (at least 5 seconds), and short enough that 5 + window + 1.2 + 4.7 + 2 stays within 30; with 10 seconds the worst case is about 23 (Complexity; Worked example, step 2).
6. 150 unread messages need 150 writes with one flag each and 1 with a marker; in the example, 90,000 writes per second against 9,000. It is correct because opening a conversation marks everything up to the newest as read, and markers only move forward. The marker belongs to the user, so reading on one device clears the unread count on the others (Key terms; Complexity; Edge cases; Worked example, step 2).
