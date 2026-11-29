# Ticket Booking

## Learning objectives

- Apply the full design routine to a ticket-booking service: many people want the same limited seats at the same moment, and each seat must be sold exactly once.
- Take a seat with a hold that expires by itself, using one conditional write, and say why reading the seat and then writing it, or locking it while the customer pays, fails.
- Order payment and confirmation so that a customer is never charged for a seat they do not get, and bound the time and cost of every failure path.
- Size the seat store from the hold rate, and show that the hold lasts long enough for a slow payment and a store failover.

### Key terms

- **Inventory.** The limited things that are sold, here seats; each has a state of free, held or sold.
- **Hold.** A temporary reservation of a seat for one customer. It carries a hold ID and an expiry time, and the seat returns to the pool when the hold expires.
- **Atomic claim.** A conditional write that sets a seat to held only if it is free, or if its previous hold has expired, so exactly one of several simultaneous requests succeeds.
- **Oversell.** Selling a seat to more than one customer.
- **Authorization and capture.** A payment provider can first authorize an amount (reserve it on the card without moving money), then capture it, or void the authorization. Voiding releases the reservation.
- **Idempotency key.** An identifier sent with a request so that a retry of the same request has the same effect as the first one.
- **Compensation.** An action that undoes an earlier step when a later step fails, such as voiding an authorization.
- **Waiting room.** A queue in front of the service that admits customers at the rate the service can handle.

## Problem hook

A theatre puts 50,000 seats on sale at noon. Within a minute 400,000 people open the seat map. The first version reads a seat, sees "free", shows the payment form and writes "sold" after the payment. Two customers pick seat 12C in the same second; both read "free", both pay, and both are told that the seat is theirs. The fix is a database lock held while the customer types a card number, but 10,000 customers now hold locks for minutes, the connection pool is used up, and nobody else can even look at the map. The next fix charges the card first and then looks for the seat; the 30,000 customers who lose the race are charged and refunded, and the card company sees a flood of reversals.

The design question is how a seat is reserved without a lock held during payment, how the hold ends when the customer does not pay, and what happens when the payment and the hold expiry race.

## Intuition

Think of a box office with a seating plan on the wall. A clerk puts a coloured peg in a seat when a customer says "this one", and writes the time. The customer then goes to the cashier to pay. If the customer comes back after the peg's time has run out and somebody else has taken the seat, the cashier returns the money. A smart box office takes the money last: the cashier first checks that the peg is still the customer's, then charges, then tears the ticket. The peg is the hold; checking and placing the peg in one motion is the atomic claim.

**A link to earlier levels.** Conditional writes and transactions come from SD 4; replication and failover from SD 6; queues and retries from SD 7; partitioning from SD 8; consistency from SD 9; idempotency and overload from SD 11; caches from SD 3.

## When to use

- **A hold with an expiry:** whenever a scarce thing is reserved while a slow person or a slow system completes the next step.
- **A conditional write on the seat record:** whenever one of many simultaneous requests must win and the others must be told at once.
- **Lazy expiry (an expired hold counts as free when the next claim reads it):** whenever a separate cleaning job would add a second writer and a delay.
- **Authorize, confirm, capture:** whenever money and a limited resource are taken in two systems that cannot share a transaction.
- **An idempotency key:** whenever a client may retry after a timeout.

## Template code

There is no code in this level. Apply the **routine** with these questions for a booking service:

```text
1. Requirements: browse the seat map, hold a seat, pay, receive a ticket,
   the hold expiring; time to answer a hold; time from pay to ticket;
   never sell a seat twice; never charge for a seat not received;
   behaviour when a node fails; out of scope (pricing, resale, refunds
   policy).
2. Estimates: hold attempts per second -> store nodes (busiest factor,
   one spare); memory; hold answer time; pay-to-ticket time in the worst
   case; margin between the hold deadline and the slowest payment.
3. API: getSeatMap, holdSeat, pay (with an idempotency key), getTicket.
4. Data model: seat (state, hold ID, expiry, order); order; payment by key.
5. High-level design: customer -> booking service -> seat store;
   seat map cache from change events; payment provider; ticket issuer.
6. Deep dive: the atomic claim and lazy expiry, the extension at pay
   time, authorize then confirm then capture, retries.
7. Failures: a node lost, a hold expiring during payment, authorization
   succeeded but confirm failed, capture failed, a double click.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions for the holds alone (the worked example adds the pay-time writes): 50,000 seats; peak of 20,000 hold attempts per second; a seat-store node handles 5,000 conditional writes per second and the busiest node takes at most 1.5 times the average (seats are placed on nodes by a hash of the seat ID; each node leads some seat partitions and follows others, so after a loss the leaders move to the remaining nodes); a seat record takes 200 bytes; a hold lasts 300 seconds.

**Nodes.** 1.5 × 20,000 ÷ n ≤ 5,000 gives n ≥ 6. After the loss of one, 1.5 × 20,000 ÷ (n − 1) ≤ 5,000 gives n − 1 ≥ 6, so 7 nodes.

**Memory.** 50,000 × 200 bytes = 10 MB, so the whole inventory fits on one node; the number of nodes is set by writes, not by size.

**Holds in force.** A hold is taken only for a free seat, so at most 50,000 holds exist at once, whatever the number of attempts. Failed attempts cost one conditional write each and change nothing.

| Method                                  | How                                                   | Fails when                                                                                           |
| --------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Read the seat, then write it            | read "free", then write "sold" after payment          | two customers read "free" together and both pay: oversell                                            |
| Lock the seat while the customer pays   | row lock held from "this one" to the end of payment   | 10,000 customers hold locks for minutes; the connection pool is used up and the map stops responding |
| Pay first, then look for the seat       | authorize or charge, then claim the seat              | most customers lose the race after paying and are voided or refunded; the provider is flooded        |
| Conditional hold that expires by itself | set held if free (or expired), then pay, then confirm | the hold is too short for a slow payment, or two steps are not made conditional on the hold ID       |

## Common mistakes

- **Read, then write.** Two requests read "free" before either writes. Make the claim one conditional write.
- **A lock held during payment.** Payment takes seconds to minutes. Hold the seat with data (a hold ID and an expiry), not with a lock.
- **A cleaning job as the only way a hold ends.** The seat stays blocked until the job runs, and the job is a second writer racing with customers. Let the next claim treat an expired hold as free.
- **A hold that ends during payment.** The customer is charged and the seat is already someone else's. Extend the hold when payment starts, long enough for the slowest payment and a failover.
- **Charging before confirming.** Authorize first, confirm the seat with a conditional write on the hold ID, and capture last. Then a lost race costs a void, not a refund.
- **Confirming without the hold ID.** An old request for an expired hold could take a seat held by another customer. Confirm only if the seat is held with this hold ID and it has not expired.
- **Retrying a payment without a stable key.** A double click or a timeout retry authorizes twice. Register one attempt per hold (a conditional insert) and send operation-specific keys derived from it (for example `hold:auth`, `order:capture`, `order:void`); a double click reuses the same attempt, and a concurrent retry that finds it pending waits for its result.
- **Showing the seat map from the store.** 400,000 people reading the primary slow down the claims. Serve the map from a cache and let the claim decide.

## Edge cases

- **Two requests claim the same seat.** One conditional write succeeds, the other fails and the customer is told to pick again.
- **A stale map.** The cache can show a seat as free for up to 2 seconds after it was held. The claim is still decided by the store, so the customer sees "taken", not an oversell.
- **A hold that expired but was not cleaned.** The next claim sees state held with an expiry in the past and treats the seat as free.
- **Pay clicked after the hold expired.** The extension is conditional on the same hold ID and an unexpired hold; it fails, nobody is authorized, and the customer is told that the seat was released.
- **Authorization succeeds, confirm fails.** The store failed over for longer than the margin, or a bug released the hold. The authorization is voided, which moves no money, and the customer is told that the seat is gone.
- **A payment call times out.** A timeout is not a failure: the provider may have authorized or captured. The service asks the provider for the status of the same key (at most 1 second) before deciding. If the status says authorized or captured, it continues; if the provider reports no such payment, the attempt failed and the customer is told so; if the provider cannot be reached, the order is marked pending, the seat stays claimed (never released while money may have moved), and a reconciliation job polls every 10 seconds. A pending order that is not resolved within 10 minutes is handed to a person.
- **Capture is definitively refused after the sale.** Only when the provider reports that the capture failed (declined or expired authorization) is the sale cancelled by a conditional write from sold to free for that order, and the authorization voided. A lost reply to a capture is never treated as a refusal.
- **A store node is lost.** Seats on it cannot be claimed until a new leader is elected (about 10 seconds in the example below); committed holds and sales survive because writes are acknowledged by a majority of 3 copies.
- **More attempts than capacity.** Extra requests wait in a waiting room that admits customers at the rate the store can serve; N1 is missed for the waiting customers and an alert is raised.
- **Clock differences.** Expiry is compared with the clock of the node that owns the seat, so one clock decides each seat.

### Extension (optional): choosing any seat in a block

Letting the customer say "any 2 seats together" means claiming several seats at once. If the seats live on different nodes this needs a transaction across them or a claim of a whole block as one record, which is a separate design.

## Worked example

**Problem:** Design the sale of tickets for one concert. Measured: 30,000 seats; 200,000 customers in the first 60 seconds; at most 12,000 hold attempts per second and at most 600 customers per second pressing pay. Seats are placed on seat-store nodes by a hash of the seat ID, each node leading some seat partitions and following others, so after a loss the leaders move to the remaining nodes; a node handles 4,000 conditional writes per second and the busiest takes at most 1.3 times the average. Every write is acknowledged by a majority of 3 copies and takes 25 ms; a record takes 200 bytes. Delays: a request reaches the service in at most 100 ms; the admission check takes 5 ms; the answer reaches the phone in at most 100 ms. The seat map is served from a cache rebuilt from the store's change events and is at most 2 seconds behind. A hold lasts 300 seconds. When the customer presses pay, the hold is extended so that it expires 45 seconds after the extension write commits (it is never shortened) if it is still the customer's; each pay costs 2 writes (extension and confirm). The payment provider handles 800 authorizations per second (above the 600 pay clicks); an authorization answers within 30 seconds at worst (the client timeout; normally 2 seconds); a capture takes at most 2 seconds, a void at most 2 seconds and a status lookup by key at most 1 second; the ticket issuer takes at most 500 ms, idempotent by order; every call carries an operation-specific idempotency key. A store node loss is detected within 5 seconds and a new leader is elected within 5 seconds; writes to seats on that node fail with "retry" in between. Requirements: with the store and the provider healthy (the provider answering within its limit), a hold attempt is answered within 500 ms, and a ticket is issued within 60 seconds of pressing pay even if one store failover of 10 seconds happens during the confirm; during a failover a hold attempt gets a "retry" answer within 500 ms; in every other case the customer is told within 60 seconds that the seat is not theirs and nothing was charged, or that the payment is pending, and a pending payment is resolved within 10 minutes by reconciliation or handed to a person; a seat is never sold twice and is never released while money may have moved; the map is at most 2 seconds behind; after the loss of one node its seats are unavailable for at most 15 seconds and no hold or sale is lost. Design the booking.

**Solution:**

1. **Requirements.** (F1) A customer sees the seat map. (F2) A customer holds a seat. (F3) A customer pays and receives a ticket. (F4) A hold that is not paid expires and the seat returns. (N1) With the store and provider healthy, a hold attempt is answered within 500 ms (a "retry" answer during a failover). (N2) A seat is never sold twice, is never released while money may have moved, and a customer is never charged for a seat they do not get. (N3) The map is at most 2 seconds behind. (N4) A ticket within 60 seconds of pressing pay in the healthy case (even with one 10-second failover during the confirm); otherwise within 60 seconds a no-charge failure or "pending", with pending resolved within 10 minutes. (N5) After the loss of one node its seats are unavailable for at most 15 seconds and no hold or sale is lost. Out of scope: pricing, resale, refund policy, choosing seats as a block.
2. **Estimates.** Writes at peak: 12,000 holds + 2 × 600 pay writes = 13,200 per second. Nodes: 1.3 × 13,200 ÷ n ≤ 4,000 gives n ≥ 4.29, so 5; after the loss of one, n − 1 ≥ 4.29, so 6 nodes (the 5 left take at most 1.3 × 13,200 ÷ 5 = 3,432 writes per second). A node means a physical node holding copies, and 6 ≥ 3 satisfies the majority of 3 copies. Memory: 30,000 × 200 bytes = 6 MB. Hold answer: 100 + 5 + 25 + 100 = 230 ms, within 500. Pay to ticket in the healthy case: 100 (request) + 25 (extension) + 30,000 (authorization at its timeout) + 25 (confirm) + 2,000 (capture) + 500 (ticket) + 100 (answer) = 32,750 ms, 32.75 s; with a 10 s failover during the confirm 42.75 s, within 60. Margin: the hold lasts 45 s after the extension commits, and the confirm is written at most 30 s + 25 ms later, so the margin is 45 − 30.025 = 14.975 s from that commit (125 ms after the click), longer than the 10 s failover, so a confirm retried after a failover still finds the hold. Unknown outcome: after a 30 s authorization timeout, a status lookup of 1 s gives "pending" or a definite answer at 100 + 25 + 30,000 + 1,000 + 100 = 31.225 s, within 60. Provider: 600 pay clicks per second is below 800.
3. **API.** `getSeatMap(event)`; `holdSeat(event, seat)` returns a hold ID or "taken"; `pay(holdId, card, key)`; `getTicket(order)`.
4. **Data model.** `seats(id, event, state, holdId, holdExpiresAt, orderId)` with state free, held or sold, partitioned by a hash of the seat ID and replicated on 3 nodes; `orders(id, holdId, seat, status, attempt)` with status paying, authorized, sold, captured, ticketed, pending or failed, written with a conditional insert per hold and attempt; payments identified by operation-specific idempotency keys.
5. **High-level design.** Customer app → booking service → seat store (holds, confirmation); seat store change events → seat map cache → customer app (the map); booking service → payment provider (authorize, capture, void); booking service → ticket issuer.
6. **Deep dive.** _Atomic claim:_ `holdSeat` is one conditional write that sets the seat to held with a new hold ID and an expiry of now + 300 s only if the state is free, or the state is held and the expiry has passed. One of several simultaneous requests succeeds and the others are told "taken". Because an expired hold counts as free, no cleaning job is needed, and no lock is held while the customer pays. _Pay:_ first register the attempt (a conditional insert; a double click finds it and reuses it, a concurrent retry waits for its result). Then extend the hold to expire 45 s after the write commits, never earlier than it already expires, with a conditional write that requires the same hold ID and an unexpired hold; if it fails, tell the customer and stop. Then authorize (key `hold:auth`), then confirm: a conditional write that sets the seat to sold with the order ID only if it is held with this hold ID and unexpired, and that is also accepted if the seat is already sold with this order ID, so a retry after a lost reply is safe; then capture (key `order:capture`) and issue the ticket (idempotent by order). If the confirm definitively fails, void the authorization (key `order:void`). _Unknown outcomes:_ after a timeout, ask the provider for the status of the key before deciding, as in the edge cases; the seat is never released while an authorization or capture may exist.
7. **Failures.** A node lost: seats on it fail with "retry" for about 10 s, then a new leader serves them; holds and sales are in the majority copies. The hold expires during payment: prevented by the extension, with a margin of about 15 s. Authorization times out: status lookup, then continue, fail with no charge, or pending with reconciliation every 10 s, handed to a person after 10 minutes; the seat stays claimed meanwhile. Authorization succeeds but the confirm definitively fails: void, no money moved, the customer is told the seat is gone. Capture times out: status lookup and an idempotent retry; only a definite refusal cancels the sale and voids. A double click or a retry: the same attempt and keys. More than 12,000 hold attempts per second: waiting room, N1 missed for those waiting, alert.
8. **Summary.** F1 by the cache; F2 by the atomic claim; F3 by extend, authorize, confirm, capture, ticket; F4 by lazy expiry; N1 by 230 ms; N2 by conditional writes on the hold ID, confirming before capturing, and never releasing a seat while money may have moved; N3 by change events within 2 s; N4 by 32.75 s (42.75 s with a failover) and by status lookups and reconciliation for the rest; N5 by 6 nodes, a 10 s failover and majority writes.

**Answer:** Seats live in a store of 6 nodes (5 carry the peak of 13,200 writes per second, holds plus pay-time writes, at most 3,432 each) and a hold is one conditional write that expires by itself after 300 seconds. When the customer pays, the hold is extended to 45 seconds after the extension commits, the payment is authorized, the seat is confirmed with a conditional write on the hold ID, and only then is the money captured, so a lost race costs a void and not a charge, and a timed-out payment call is resolved by asking the provider before any seat is released. A hold is answered in about 230 ms, a ticket is issued within 32.75 seconds in the healthy case (42.75 seconds with a failover), and the 15-second margin covers a 10-second failover.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why does "read the seat, then write it" oversell, and what single operation prevents it?
2. Why is a database lock held while the customer pays a poor way to reserve a seat?
3. 20,000 hold attempts arrive per second, a node handles 5,000 conditional writes per second, and the busiest node takes 1.5 times the average. How many nodes survive the loss of one?
4. A customer presses pay as the hold is about to expire. How does the design keep the seat theirs while the payment runs?
5. Authorization succeeded but the seat can no longer be confirmed. What happens, and why is the order authorize, confirm, capture better than charging first?
6. A customer double-clicks pay, or the phone retries after a timeout. How does the design avoid two charges?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Two requests can read "free" before either writes, so both sell. One conditional write that sets the seat to held only if it is free (or its hold expired) lets exactly one succeed (Problem hook; Common mistakes).
2. Payment takes seconds to minutes, so many customers hold locks at once and the connection pool is used up; the reservation should be data with an expiry, not a lock (Common mistakes; Complexity table).
3. 1.5 × 20,000 ÷ n ≤ 5,000 gives n ≥ 6; after a loss n − 1 ≥ 6, so 7 nodes (Complexity).
4. The extension is a conditional write on the same hold ID, unexpired, that makes the hold expire 45 seconds after the write commits (never earlier than it already expires); it outlasts a 30-second authorization plus the confirm, with a margin of about 15 seconds. If the hold already expired, the extension fails and nobody is authorized (Worked example, steps 2 and 6; Edge cases).
5. The authorization is voided, which moves no money, and the customer is told that the seat is gone. Charging first would turn every lost race into a refund, flooding the provider (Common mistakes; Edge cases).
6. One attempt is registered per hold with a conditional insert, so a double click reuses it, and each authorize, capture and void carries an operation-specific key derived from it, so a repeat has the same effect as the first call; a concurrent retry waits for the pending result (Key terms; Worked example, step 6).
