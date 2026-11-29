# Distributed Key-Value Store

## Learning objectives

- Apply the full design routine to a store that keeps a huge number of small values on many machines, with three copies of each, and still answers in a few milliseconds when a machine fails.
- Place keys with consistent hashing and virtual nodes, so that adding or losing a node moves only a small share of the data and no node carries much more than the average.
- Choose the number of copies N and the read and write quorums R and W, and say exactly what R + W > N guarantees and what it does not.
- Repair copies that missed writes (hints, read repair, anti-entropy with hash trees), and bound the time and the data volume of each repair.

### Key terms

- **Key-value store.** A store with the operations `put(key, value)` and `get(key)`; the key decides where the value lives.
- **Consistent hashing.** Keys and nodes are hashed onto a ring of numbers; a key belongs to the first node clockwise from its hash. Adding or removing a node moves only the keys next to it on the ring.
- **Virtual node.** One physical node owns many points on the ring (here 128), so its share is spread evenly and a lost node's keys go to many other nodes.
- **Replication factor (N).** The number of copies of each key (here N = 3). The ring decides the first replica; the next two distinct physical nodes clockwise hold the other copies.
- **Quorum (W and R).** A write succeeds when W replicas have stored it; a read asks for R replicas and returns the newest value. With R + W > N every read set shares at least one replica with every acknowledged write set.
- **Coordinator.** The node that receives a client request and talks to the replicas; any node can be a coordinator.
- **Hinted handoff.** When a replica is down, the coordinator keeps the write as a hint on its own disk and delivers it when the replica returns. The hint window (here 1 hour) is counted from the first write the replica missed; hints are kept until delivered if the replica returns inside the window, and dropped after it. Hints do not count toward W.
- **Read repair.** A read that sees an older value on one replica writes the newest value to it.
- **Anti-entropy.** A background comparison of replicas with hash trees (Merkle trees): equal subtrees are skipped, so only the differing keys are transferred.
- **Last-write-wins (LWW).** The value with the larger timestamp (ties broken by request ID) wins. The client stamps a put with its clock when it first creates the request and resends the same request ID and timestamp on every retry; clocks differ by at most a measured error. A replica ignores a version it already holds and keeps a newer one, so a retry can never overwrite a later write.

## Problem hook

A team stores user preferences in one database server. When the table reaches 600 GB the server cannot hold it, so they split the keys by `hash(key) mod 8` across eight servers. A month later they add a ninth server; the formula changes for almost every key, so about 8 keys in 9 must move at once and the cluster spends a day copying data while serving stale answers. They then add a second copy of each key for safety, but the copy is written asynchronously: when a server dies, the newest writes die with it, and users see their changed settings revert. Finally one popular key range makes one server run at four times the load of the others.

Four questions follow: where does a key live so that growth moves little data, how many copies must acknowledge a write and how many must answer a read, how do copies that missed a write catch up, and what exactly can a client rely on while a node is down.

## Intuition

Think of a library whose books are shelved by a number on the spine, around a circular corridor of shelves. Each librarian looks after the stretch of shelves between his own marker and the next. A new librarian takes over part of one stretch; nobody else moves a single book. Every book has three copies, kept by the next three librarians along the corridor. To change a book, a clerk has to get two of the three librarians to sign for it; to read, the clerk asks two and takes the newest. Any two signers and any two readers must include one librarian in common, so the reader always meets a signer. If a librarian is away, the others write a note for him ("hint") and hand it over when he returns, and once in a while two librarians compare the spines of their shelves, section by section, and fix the differences.

The guarantee is for a fixed set of three replicas and holds when no competing write to the key falls within the clock error.

**A link to earlier levels.** Hashing and trees come from Level 8; replication and failover from SD 6; partitioning and consistent hashing from SD 8; consistency and quorums from SD 9; overload and timeouts from SD 11; conditional writes from SD 4.

## When to use

- **Consistent hashing with virtual nodes:** whenever the data is spread over many machines that join and leave, and the keys are looked up by exact key.
- **N = 3 with W = 2 and R = 2:** whenever reads must see acknowledged writes while one copy is down, and writes must continue, as long as the replica set is fixed and no competing write falls within the clock error (5 ms in this level's model).
- **Hinted handoff:** whenever outages are short compared with the time that a node can keep a backlog of writes for it.
- **Anti-entropy with hash trees:** whenever replicas can differ because of long outages or lost messages, and a full comparison would transfer far too much data.
- **Last-write-wins:** whenever concurrent writes to one key are rare and an occasional wrong order is acceptable (settings, profiles, caches), and never for counters or balances.

## Template code

There is no code in this level. Apply the **routine** with these questions for a key-value store:

```text
1. Requirements: put and get; time to answer; what a read must see after
   an acknowledged write and under which failures; behaviour when a node
   is lost; repair time after an outage; out of scope (range scans,
   transactions across keys, secondary indexes).
2. Estimates: keys x size x N = bytes -> nodes by storage (busiest-node
   factor, one spare); operations per second x replicas contacted ->
   nodes by throughput; hint volume and replay time; hash-tree build and
   transfer time; latency in the normal and the failure case.
3. API: put(key, value), get(key); a put carries a request ID and a
   timestamp that every retry repeats; an error means "outcome unknown".
4. Data model: key -> (value, timestamp); ring of virtual nodes; hints.
5. High-level design: client -> any coordinator -> N replicas on the
   ring; gossip for membership; background repair.
6. Deep dive: placement and virtual nodes, the quorum and what it
   guarantees, repair (hints, read repair, anti-entropy).
7. Failures: one replica down, the coordinator down, two replicas of one
   key down, a slow replica, a long outage, a node added.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions: 200 million keys of 1 KB; N = 3, so 600 GB; a node stores at most 100 GB; a node handles 15,000 replica operations per second (reads and writes together); peak load of 30,000 reads and 10,000 writes per second; every write goes to 3 replicas and every read goes to 3 replicas, answering when 2 have replied; with 128 virtual nodes the busiest node takes at most 1.25 times the average.

**Storage.** 1.25 × 600 ÷ n ≤ 100 gives n ≥ 7.5, so 8; after the loss of one, 1.25 × 600 ÷ (n − 1) ≤ 100 gives n − 1 ≥ 7.5, so 9 nodes.

**Throughput.** Replica operations: 10,000 × 3 + 30,000 × 3 = 120,000 per second. 1.25 × 120,000 ÷ n ≤ 15,000 gives n ≥ 10; after the loss of one, n − 1 ≥ 10, so 11 nodes. Throughput decides, not storage (with 10 nodes left each holds at most 1.25 × 600 ÷ 10 = 75 GB).

| Method                          | How                                       | Fails when                                                                                                                        |
| ------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Keys split by `hash(key) mod n` | n servers, key to server by the remainder | n changes: about n keys in n + 1 must move                                                                                        |
| One point per node on the ring  | each node owns one arc                    | arcs differ a lot in length (the busiest node can take about twice the average) and a lost node's whole arc goes to one neighbour |
| Virtual nodes on the ring       | each node owns 128 small arcs             | too few virtual nodes leave the load uneven; too many make the ring table large                                                   |
| One leader per partition        | one replica serves, followers copy        | the leader is lost: its keys are unavailable until a new leader is elected                                                        |

## Common mistakes

- **`hash(key) mod n`.** Growth moves almost every key. Use a ring, so that a new node takes about 1 ⁄ (n + 1) of the keys.
- **One point per node.** Arcs are uneven and a lost node overloads one neighbour. Give each node many virtual nodes.
- **Putting the copies of a key on one machine.** The next N points on the ring may belong to the same physical node. Choose the next N distinct physical nodes.
- **Believing R + W > N without conditions.** It guarantees overlap only for acknowledged writes under a strict quorum on a fixed set of replicas, and returns the newest value only if the newest is decided correctly (see LWW). Hints that count toward W break the overlap.
- **Retrying a put as a new write.** If the retry gets a fresh timestamp it can overwrite a later write. Resend the same request ID and timestamp.
- **Reading an error as "not stored".** A put that times out may be on none, some or all replicas, and repair can spread it later. An error means the outcome is unknown.
- **Counting hints toward W.** A hint is stored on a node that is not a replica of the key; a read set of 2 replicas can miss it entirely.
- **Last-write-wins for counters.** Two increments within the clock error lose one. Use LWW only for values that are replaced.
- **Waiting for all replicas.** One slow replica then slows every request. Answer when the quorum has replied.
- **No repair for long outages.** Hints expire after the hint window; read repair touches only keys that are read. Run anti-entropy.

## Edge cases

- **One replica of a key is down.** Writes still reach 2 replicas, reads still return when 2 have replied; the dead replica's copy gets a hint.
- **Two replicas of a key are down.** A write cannot reach W = 2 and fails with an error; a read cannot reach R = 2 and fails. The store prefers an error to an unsafe answer.
- **The coordinator is down.** The client times out after 20 ms and sends the same request (same request ID and timestamp) to another node. A replica that already holds this version ignores it, and a replica that holds a newer version keeps it, so the retry cannot overwrite a later write.
- **A put returns an error.** The outcome is unknown: the write may be on 0 to 3 replicas, and later repair may make it visible. The client resends the same version or reads the key; the store never reports "not stored".
- **A replica returns after an outage.** It takes part in every new write and read at once. Its stale copies are harmless to correctness: an acknowledged write is on at least 2 replicas, so any read of 2 includes one that holds it and the newest timestamp wins. Repair restores the third copy.
- **A slow replica.** The coordinator answers as soon as 2 of 3 replicas have replied.
- **Two writes to the same key within the clock error.** The order is decided by the timestamps and may differ from the real order; the visibility guarantee does not cover this case.
- **A partition.** The side with at least 2 replicas of a key can serve it; the other side returns errors for that key.
- **A node is added or replaced.** The new node is not yet a replica: it streams its ranges from the current replicas while receiving every new write to them as an extra copy, which does not count toward W. When the stream and the extra copies are applied, a new versioned membership table makes it a replica and the old third replica drops the range; until then quorums use the old three, and a replica rejects a request that carries an older table version. A node that is lost stays in the ring until an operator replaces it by this process; its keys are served by the other two replicas.
- **A deleted key.** A delete writes a tombstone with a timestamp, kept longer than the repair interval, so that a stale replica cannot bring the key back.
- **Clock jumps.** A node whose clock is ahead by more than the measured error can make its writes win wrongly; nodes that exceed the error are removed from service.

### Extension (optional): concurrent writers

If two writers can update the same key at the same time and both updates must survive, last-write-wins is not enough. Version vectors keep both values and let the application merge them, which is a separate design.

## Worked example

**Problem:** Design the store for user profiles and sessions. Measured: 100 million keys with 2 KB values; N = 3; peak of 20,000 reads and 5,000 writes per second. A node stores at most 120 GB and handles 10,000 replica operations per second (reads and writes together); with 128 virtual nodes the busiest node takes at most 1.2 times the average. A write goes to all 3 replicas and succeeds when 2 have stored it (W = 2); a read goes to all 3 replicas and returns when 2 have replied (R = 2), with the newest timestamp winning; this is a strict quorum, and hints do not count. A network hop takes 0.5 ms one way; a replica write takes 3 ms and a replica read 2 ms; a replica that has not replied within 40 ms counts as failed; a client attempt times out after 20 ms and the client retries once at another coordinator, resending the same request ID and timestamp (the client stamps a put with its clock); clocks of clients and nodes differ by at most 5 ms. Failure detection: a node is declared dead 5 seconds after its last heartbeat. The busiest-node factor of 1.2 also bounds a node's share of the write stream. A hint is stored on the coordinator's disk (on spare space) and replayed at 20 MB/s; the hint window of 1 hour is counted from the first write the replica missed. Hash trees are built at 200 MB/s per node; anti-entropy runs once an hour; a repair stream runs at 100 MB/s. These repair rates were measured under the peak load and use bandwidth reserved for repair, apart from the limit of 10,000 replica operations per second. A new node streams its ranges at 100 MB/s while it receives every new write to them as an extra copy. Requirements: with at most one thing failing per request (a slow replica, a dead replica or a dead coordinator) an operation succeeds or returns an error within 50 ms; a read that starts after a write was acknowledged returns that write or a newer one when at most one replica of the key is unavailable and no other write to the key is within 5 ms, on a fixed set of replicas; after the loss of one node no operation on its keys fails except requests in flight at that moment; a replica that returns within 1 hour of its first missed write is brought up to date by hints without manual steps (if a node holding hints is lost too, requirement N5 applies); a node that returns after any outage is consistent within 90 minutes; with two replicas of a key unavailable, writes and reads of that key fail instead of returning unsafe answers. Design the store.

**Solution:**

1. **Requirements.** (F1) `put(key, value)`. (F2) `get(key)`. (N1) With at most one failure per request, an operation succeeds or the client gets an error within 50 ms; an error from a put means the outcome is unknown. (N2) A read after an acknowledged write returns it or a newer value, with at most one replica of the key unavailable and no competing write within 5 ms, on a fixed set of replicas. (N3) After the loss of one node, no operation on its keys fails except those in flight. (N4) A replica that returns within 1 hour of its first missed write is brought up to date by hints. (N5) A node returning after any outage is consistent within 90 minutes. (N6) With two replicas of a key unavailable, operations on it fail safely. Out of scope: range scans, transactions across keys, secondary indexes, concurrent writers that must both survive.
2. **Estimates.** Storage: 100 million × 2 KB = 200 GB; × 3 = 600 GB; 1.2 × 600 ÷ n ≤ 120 gives n ≥ 6; after one loss 7. Replica operations: 5,000 × 3 + 20,000 × 3 = 75,000 per second; 1.2 × 75,000 ÷ n ≤ 10,000 gives n ≥ 9; after the loss of one, n − 1 ≥ 9, so 10 nodes (with 9 left the busiest holds 1.2 × 600 ÷ 9 = 80 GB, within 120). Latency, normal: 0.5 + 0.5 + 3 + 0.5 + 0.5 = 5 ms for a put and 0.5 + 0.5 + 2 + 0.5 + 0.5 = 4 ms for a get; a dead or slow replica does not change this, because 2 of 3 replies suffice. Quorum unreachable: the coordinator stops waiting after 0.5 + 0.5 + 40 + 0.5 = 41.5 ms, but the client gives up on each attempt after 20 ms, so it receives its error after 20 + 20 = 40 ms (outcome unknown), within 50. Dead coordinator: 20 + 5 = 25 ms, within 50. Detection: 5 s, after which nodes route around the dead node. Hints: the busiest node receives at most 1.2 × 5,000 × 3 ÷ 10 = 1,800 replica writes per second × 2 KB = 3.6 MB/s; for 1 hour (the window) 12.96 GB, spread over the 9 other nodes (1.44 GB each on average, against at least 120 − 72 = 48 GB spare on each, as the busiest of 10 holds 1.2 × 600 ÷ 10 = 72 GB); replay at 20 MB/s takes 12,960 MB ÷ 20 = 648 s after the node returns. Anti-entropy: building the tree for at most 72 GB takes 72,000 MB ÷ 200 = 360 s; transferring the whole range, if everything differs, takes 72,000 ÷ 100 = 720 s; with a scan once an hour a returning node is consistent within 3,600 + 360 + 720 = 4,680 s = 78 minutes, within 90. Writes made after a tree was built reach the returning node as ordinary writes, and a streamed value is applied only if its timestamp is newer, so nothing is left to catch up. Adding an 11th node: it streams about 600 ÷ 11 ≈ 54.5 GB in 545 s at 100 MB/s while receiving every new write to its ranges as an extra copy, and joins the replica set after that.
3. **API.** `put(key, value, requestId, timestamp)` returns ok or an error (outcome unknown), and every retry repeats the request ID and timestamp; `get(key)` returns the value and its timestamp or an error.
4. **Data model.** `key → (value, timestamp, tombstone flag)` on each replica; a ring with 128 virtual nodes per physical node; hint records `(target node, key, value, timestamp)`; a versioned membership table spread by gossip.
5. **High-level design.** Client → any node (the coordinator) → the 3 replicas that follow the key's hash on the ring (distinct physical nodes); gossip spreads membership; a background process runs anti-entropy.
6. **Deep dive.** _Placement:_ hash the key onto the ring and take the next 3 distinct physical nodes; a new node takes about 1 ⁄ (n + 1) of the keys on average, and a lost node's ranges are spread over many nodes; the ring gives the first replica and the next two distinct physical nodes clockwise hold the other copies, and the replica set of a key changes only through the stream-and-join step of a planned membership change. _Quorum:_ the coordinator sends the put to all 3 replicas with the client's timestamp and answers when 2 have stored it; a get asks all 3, answers when 2 have replied and returns the value with the newest timestamp. Any 2-replica read set shares a replica with any 2-replica write set, because 2 + 2 > 3, so an acknowledged write is seen by every later read when at most one replica of the key is unavailable and no competing write is within 5 ms; timestamps decide the newest. _Repair:_ if a replica is down, the coordinator keeps a hint for up to 1 hour and replays it when the node returns; a get that sees an older value on a replica writes the newest value back (read repair); anti-entropy compares hash trees of each range hourly and transfers only differing keys, which also repairs outages longer than the hint window, expired hints and hints lost with their coordinator. A returning node takes part in new writes at once, and streamed values never overwrite newer ones. _Retries:_ a retry repeats the request ID and timestamp, so it is the same write and cannot overwrite a later one; an error means the outcome is unknown.
7. **Failures.** One replica down: operations continue at 5 ms and 4 ms, hints accumulate at up to 3.6 MB/s. A coordinator down: 25 ms with the retry. Two replicas of a key down: the coordinator gives up after 41.5 ms and the client receives an error after 40 ms (a put's outcome is unknown); keys with at most one replica down are unaffected. A long outage: hints are dropped after the 1-hour window and anti-entropy brings the node up to date within 78 minutes of its return. A node holding hints lost: anti-entropy covers its keys. A slow replica: the other two answer. A node added: 545 s of streaming, then it joins. Overload beyond 75,000 replica operations per second: requests wait or fail and an alert is raised.
8. **Summary.** F1 and F2 by coordinators and replicas; N1 by 5 ms, 4 ms, 25 ms and the client's 40 ms error; N2 by W + R > N with a strict quorum on a fixed replica set and timestamps (no competing write within 5 ms); N3 by 2-of-3 quorums and a 25 ms retry; N4 by hints (648 s replay); N5 by anti-entropy within 78 minutes; N6 by strict quorums returning errors.

**Answer:** Keys are placed on a ring with 128 virtual nodes per machine, 10 machines in all (9 carry the peak of 75,000 replica operations per second, each at most 10,000), with 3 copies per key. A put succeeds when 2 replicas store it and a get returns the newest of 2 replies, so a read sees every acknowledged write while one copy is down (when no competing write falls within the 5 ms clock error), in 5 ms and 4 ms. Hints cover outages up to an hour, and hourly anti-entropy with hash trees brings a returning node up to date within 78 minutes. With two copies of a key down, operations on that key fail rather than answer unsafely.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why does `hash(key) mod n` make growth expensive, and what does a ring with virtual nodes change?
2. With N = 3, why do W = 2 and R = 2 let a read see an acknowledged write, and what happens when two replicas of a key are down?
3. 30,000 reads and 10,000 writes arrive per second, each going to 3 replicas, a node handles 15,000 replica operations per second, and the busiest takes 1.25 times the average. How many nodes survive the loss of one?
4. Why must hints not count toward W?
5. A replica was down for 5 hours. Why are hints and read repair not enough, and what repairs it?
6. When is last-write-wins acceptable, and when is it not?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. When n changes, almost every key's remainder changes, so about n keys in n + 1 must move. On a ring a new node takes only the ranges next to its points, about 1 ⁄ (n + 1) of the keys, and virtual nodes spread both the load and a lost node's ranges evenly (Problem hook; Complexity table).
2. A read set of 2 and a write set of 2 out of 3 replicas must share one replica (2 + 2 > 3), so the read meets the acknowledged write and takes the newest timestamp, provided no competing write falls within the clock error. With two replicas of a key down neither quorum can be reached, so operations on that key fail with an error (Worked example, step 6; Edge cases).
3. 30,000 × 3 + 10,000 × 3 = 120,000 replica operations per second; 1.25 × 120,000 ÷ n ≤ 15,000 gives n ≥ 10; after a loss n − 1 ≥ 10, so 11 nodes (Complexity).
4. A hint lives on a node that is not a replica of the key, so a read of 2 replicas can miss it; counting it toward W would let a write be acknowledged without 2 real replicas holding it and break the overlap (Key terms; Common mistakes).
5. Hints are kept for 1 hour, so most of the writes are lost to the replica, and read repair touches only keys that are read. Anti-entropy compares hash trees, finds the differing ranges and streams only those keys, within the hourly scan plus the tree build and transfer (Worked example, steps 2 and 6).
6. It is acceptable when values are replaced, concurrent writes to one key are rare, and the order of two writes within the clock error does not matter (settings, profiles). It is not acceptable for counters or balances, where two updates within the clock error must both count (When to use; Common mistakes).
