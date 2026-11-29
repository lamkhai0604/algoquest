# Ride Sharing and Nearby Search

## Learning objectives

- Apply the full design routine to a ride-hailing service: drivers send locations, riders ask for a ride, and one driver must be offered to one rider at a time.
- Find nearby drivers with a grid of cells, and say why scanning every driver, or a single sort by latitude, falls short.
- Separate two jobs: selecting candidates (a search) and choosing the match (a decision that must be exclusive), and give each its own store and rules.
- State how fresh a location must be, size the index from update and search rates, and bound the time until a rider is matched or told that no driver is free.

### Key terms

- **Location update.** A message from a driver's phone with its position, sent every few seconds.
- **Cell.** A square of the map with a fixed edge, here 500 m, identified by a number computed from latitude and longitude (a geohash or a grid such as H3 works the same way). A driver belongs to one cell at a time.
- **Geospatial index.** A structure that maps a cell to the drivers inside it, so that nearby drivers are found by reading cells, not by comparing every driver.
- **Ring.** The cells around a centre cell: ring 1 is the 8 cells touching it, ring 2 the 16 around those. A search with k rings reads (2k + 1)² cells.
- **Candidate search.** Reading the cells around the rider, dropping drivers farther than the search radius, and keeping the closest few for ranking by estimated time of arrival (ETA).
- **Freshness window.** The age beyond which a stored position is ignored, here 10 seconds. Age is counted from the time the phone took the sample (clock differences are ignored in this level).
- **Offer.** A request sent to one driver to take one ride, valid for a short time (here 12 seconds).
- **Claim.** An exclusive reservation of a driver for one rider, made with a conditional write ("set the state to offered only if it is free", a compare-and-set, SD 4) on a small durable store. The claim carries an offer ID, and accept, decline and expiry are conditional on that ID.

## Problem hook

A ride service keeps every driver in one table and runs "find the 10 closest drivers" by computing the distance to all 50,000 rows for each request. At 400 requests a second that is 20 million distance computations a second, and the answers slow down just when the evening rush begins. Two riders request a ride within the same second, both are shown the same nearest driver, and both are told "your driver is on the way". The next day the team makes the position table fast, but a driver whose phone lost its signal in a tunnel still appears on the map 4 minutes later, and a rider is matched to a car that is no longer there. Last, a rider on a street corner finds that the driver one block away is "outside the search", because the search looked only in the rider's own square.

These are four problems: finding nearby drivers cheaply, giving each driver to one rider, using only fresh positions, and searching across cell borders. The design question is what is indexed by cell, what must be exclusive, and how old a position may be.

## Intuition

Think of a taxi rank at a large station with a street map pinned to the wall, divided into labelled squares. Each driver who radios in puts a magnet on his square, and moves it when he drives into the next one. A rider asks the dispatcher: the dispatcher looks at the rider's square and the squares around it, not at the whole city, and then phones the best car. A magnet that has not moved for a while is taken down, because the driver may have gone. And the dispatcher writes a driver's name in a ledger beside the phone before calling him, so that the colleague at the next desk does not call the same man.

**A link to earlier levels.** Conditional writes (compare-and-set) and indexes come from SD 4; replication and failover from SD 6; queues and timeouts from SD 7; partitioning by a key from SD 8; consistency from SD 9; overload from SD 11; search indexes and IDs from SD 14.

## When to use

- **A grid index by cell:** whenever many moving points must be found by "near here", and every update and every search should touch a few cells only.
- **Soft state for positions, durable state for claims:** whenever data is replaced every few seconds anyway (positions) but a decision must never be lost or doubled (who is offered which ride).
- **A freshness window:** whenever data comes from devices that can disappear without saying so.
- **A compare-and-set claim per driver:** whenever one resource may be given to only one requester, and requests for different resources must not wait for each other.
- **Offers with an expiry and a limit:** whenever a decision depends on a person who may not answer.

## Template code

There is no code in this level. Apply the **routine** with these questions for a dispatch service:

```text
1. Requirements: location updates, searching nearby, one offer per driver
   at a time, time to the first offer, time until matched or "no
   driver", freshness of positions, behaviour when a node fails, and
   what is out of scope (pricing, payments, routing).
2. Estimates: drivers x update rate = updates per second (plus extra
   writes when a driver changes cell); requests x cells per search =
   cell reads per second; index nodes with a busiest-node factor and
   one spare; time to the first offer; worst-case time to "no driver".
3. API: updateLocation(driver, lat, lon); requestRide(rider, lat, lon);
   offer events to drivers; accept(driver, ride).
4. Data model: cell -> drivers with last position and time; a driver
   state record (free, offered, on a ride) with the claim; ride records.
5. High-level design: phone -> gateway -> location index (partitioned by
   cell) ; request -> candidate search -> ETA -> claim -> offer.
6. Deep dive: the cell grid and rings, the candidate search versus the
   claim, and the freshness window.
7. Failures: an index node lost, a driver who never answers, a hot cell,
   two riders choosing the same driver.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions: 200,000 drivers online at peak, each sending a location every 5 seconds; 20% of updates move a driver into another cell (such an update costs two index writes: remove and add); 1,000 ride requests per second at peak; cells of 500 m, a search radius of 1 km; an index node that handles 8,000 writes per second and 10,000 cell reads per second, with the busiest node taking at most 1.5 times the average.

**Updates.** 200,000 ÷ 5 = 40,000 updates per second; 20% of them cost two writes: 40,000 × 1.2 = 48,000 index writes per second.

**Index nodes for writes.** 1.5 × 48,000 ÷ n ≤ 8,000 gives n ≥ 9. After the loss of one, 1.5 × 48,000 ÷ (n − 1) ≤ 8,000 gives n − 1 ≥ 9, so 10 nodes.

**Cells per search.** A rider can be anywhere in the centre cell. With k rings the search reaches at least k × 500 m beyond the centre cell in every direction, so a 1 km radius needs k = 2 (2 × 500 = 1,000 m): (2 × 2 + 1)² = 25 cells. With 1 ring only 500 m is certain.

**Cell reads.** 1,000 × 25 = 25,000 cell reads per second; 1.5 × 25,000 ÷ 10,000 = 3.75 nodes' worth of reads (with 10 nodes and one lost, 1.5 × 25,000 ÷ 9 ≈ 4,167 reads per second on the busiest survivor), so the writes decide the number of nodes. Memory is small: 200,000 × 100 bytes = 20 MB.

**Candidates.** A cell of 0.25 km² in a busy area with 25 drivers (100 per km²) gives 25 × 25 = 625 drivers in 25 cells; the circle of 1 km radius covers π ÷ 6.25 ≈ 0.503 of that area (3.14 km² against 6.25 km²), so about 314 drivers are left to rank.

| Method                         | How                                              | Fails when                                                                                          |
| ------------------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Scan every driver              | compute the distance to all 200,000 per request  | 1,000 requests a second mean 200 million computations a second                                      |
| Sort or index by latitude only | read a band of latitudes and filter by longitude | a band reaches across the whole city, so most of what is read is far away                           |
| Grid of cells with rings       | read (2k + 1)² cells around the rider            | density varies a lot (an airport has 10 times the drivers of a suburb), so one cell is hot or empty |
| Tree that splits dense areas   | smaller cells where there are more drivers       | every update may split or merge cells, which is more complex to keep correct while drivers move     |

## Common mistakes

- **Comparing the rider with every driver.** The cost grows with the fleet and with the request rate. Read the few cells around the rider.
- **Searching only the rider's own cell.** A driver 100 m away across a border is missed. Read the rings that cover the radius.
- **Sizing the ring from the average distance.** The rider may stand at the cell's edge. Use k × edge ≥ radius.
- **Storing positions as durable records.** A position is replaced every 5 seconds. Keep it in memory and let it rebuild from the next updates.
- **Check, then set.** Reading "free" and then writing "offered" lets two riders both read "free". Use a conditional write so one of them fails and moves on.
- **A lock for the whole city.** Every claim waits for every other. Claims for different drivers do not conflict, so make the condition per driver.
- **Trusting an old position.** A phone in a tunnel stops sending, and its last position stays. Ignore positions older than the freshness window.
- **Unconditional accept or release.** Offer X expires, the driver is claimed for offer Y, and then a late accept for X arrives. If accept and release ignore the offer ID, X takes the driver or an old release erases Y. Make each transition conditional on the matching, current offer ID.
- **Offering to many drivers at once.** Several drivers accept and all but one are disappointed. Offer to one at a time, with a limit.

## Edge cases

- **A driver crosses a cell border.** The update removes the driver from the old cell and adds it to the new one. If the second step is lost, the next update repairs it within one period.
- **A hot cell.** An airport cell can hold 10 times the average. Placing cells on nodes by a hash of the cell ID spreads different cells over the nodes, but all updates to one cell still reach its owner; if one cell exceeds a node's limit, that area must use finer cells, which hash to different nodes.
- **No driver nearby.** If the search finds no free driver, the rider can be told at once, or the search can widen by one ring (each extra ring adds cells and time).
- **A lost update.** One missing update makes a position 9.5 seconds old at worst in the example below, still inside the 10-second window; after two missing updates the driver is ignored from the moment the sample is 10 seconds old until a new update arrives.
- **The same driver chosen by two riders.** Both try the conditional write; one succeeds. The other rider takes the next candidate from its ranked list.
- **A driver who does not answer.** The offer expires after 12 seconds, the claim is released only if it still carries that offer's ID, and the next candidate is offered the ride. A late accept for the old offer fails its condition, and the driver's app is told that the offer expired. After 4 offers the rider is told that no driver is available.
- **A lost index node.** Its cells move to other nodes; they are empty until the drivers' next updates arrive. The claims are in another store, so offers already made are not lost.
- **Position error.** A position that is 9.5 seconds old may be 190 m away at 20 m/s. The search is exact for the stored positions, not for the true current ones, so the result is a shortlist ranked by estimated arrival time from eligible stored samples, not a promise of the globally nearest driver.

### Extension (optional): pooled rides

Sharing a ride between riders adds a second decision: which riders can share a vehicle without long detours. It uses the same nearby search but needs route planning, so it is a separate design.

## Worked example

**Problem:** Design the dispatch of a ride-hailing service for one city. Measured: 50,000 drivers online at peak, each sending a location every 4 seconds; 15% of updates move a driver into another cell and cost two index writes. Ride requests: 400 per second at peak. Cells are 500 m, the search radius is 1 km, and a search reads the centre cell and 2 rings. An index node, in memory, handles 5,000 writes per second and 8,000 cell reads per second (separate limits, measured); cells are placed on nodes by a hash of the cell ID, and the busiest node takes at most 1.4 times the average. Measured: 25 drivers per cell on average in a search; the circle of the radius leaves about 314 of the 625 drivers in the 25 cells. The ETA service answers for 10 candidates in 40 ms (measured). Delays: the rider's request reaches the service in at most 100 ms; reading 25 cells and filtering takes 5 ms; the claim step (re-checking the candidate's position time and a conditional write on the driver state store, measured) takes 10 ms, and the store handles 5,000 conditional writes per second per node, replicated on 3 nodes; a request makes at most 10 claim attempts in all, taking candidates in ranked order, and re-searches never; a message to a phone, an offer or "no driver", arrives in at most 150 ms. A driver's update takes at most 1 second to arrive and 0.5 seconds to be indexed; a driver drives at most 20 m/s. An offer to a driver is valid for 12 seconds; at most 4 offers are made to one rider, one at a time. Detecting a lost index node takes 5 seconds. Requirements: the first offer is pushed within 1 second of the request when no failure is in progress and an eligible candidate exists; a rider is offered or told that no driver is free within 60 seconds; a position older than 10 seconds is never used; a driver is never offered to two riders at once; after the loss of one index node, an area may show missing drivers for at most 12 seconds (assuming no update is also lost during the recovery) and offers already made must not be lost. Design the dispatch.

**Solution:**

1. **Requirements.** (F1) Drivers send locations. (F2) A rider requests a ride and the service finds the closest free drivers within 1 km. (F3) A driver is offered to one rider at a time. (N1) The first offer is pushed within 1 second of the request when no failure is in progress and an eligible candidate exists. (N2) A rider has a driver, or is told that none is free, within 60 seconds, the message included. (N3) A position older than 10 seconds is never used. (N4) After the loss of one index node, an area may show missing drivers for at most 12 seconds (assuming no update is also lost during the recovery), and offers already made are not lost. Out of scope: pricing, payments, routing, pooled rides.
2. **Estimates.** Updates: 50,000 ÷ 4 = 12,500 per second; with 15% moving to another cell, 12,500 × 1.15 = 14,375 index writes per second. Index nodes: 1.4 × 14,375 ÷ n ≤ 5,000 gives n ≥ 4.03, so 5; after the loss of one, n − 1 ≥ 4.03, so 6 nodes (the 5 left take at most 1.4 × 14,375 ÷ 5 = 4,025 writes per second). Reads: 400 × 25 = 10,000 cell reads per second; with 5 nodes left, 1.4 × 10,000 ÷ 5 = 2,800, within 8,000. Memory: 50,000 × 100 bytes = 5 MB. Candidates: 25 cells × 25 drivers = 625, about 314 inside the circle; the 10 closest go to the ETA service. First offer, when the first claim succeeds: 100 + 5 + 40 + 10 + 150 = 305 ms; with up to 9 failed claims before it, 305 + 9 × 10 = 395 ms, within 1 second. Claims: at most 10 attempts per request, so 400 × 10 = 4,000 per second, within 5,000. Time to the end: the first offer at 0.305 s, each of the 4 offers lasts 12 s, each further offer takes 10 + 150 = 160 ms to claim and push, and the "no driver" message takes 150 ms: 0.305 + 4 × 12 + 3 × 0.16 + 0.15 = 48.935 s; the 6 attempts that may fail in addition to the 4 that succeed add 60 ms, so 48.995 s at worst, about 49.0 seconds, within 60. Freshness: a position is at most 4 + 1 + 0.5 = 5.5 seconds old at the index; with one lost update 9.5 seconds, within 10; with two lost updates the sample passes 10 seconds of age 0.5 seconds after the second update should have arrived, and the driver is ignored from then until a new update arrives. Distance error: 20 m/s × 9.5 s = 190 m. Node loss: 5 s to detect, up to 4 s for a driver's next update, 1 s to arrive and 0.5 s to index is 10.5 seconds, within 12.
3. **API.** `updateLocation(driverId, lat, lon)`; `requestRide(riderId, lat, lon)`; the server pushes `offer(rideId, rider, pickup)` to a driver and the driver answers `accept(offerId)` or `decline(offerId)`.
4. **Data model.** The location index: `cell → {driver, lat, lon, updatedAt}` and `driver → cell`, in memory. The driver state store: `drivers(id, state, offerId, offerExpiresAt)` with states free, offered and on-ride, replicated on 3 nodes, with a conditional write; `offerId` identifies the current offer. Rides: `rides(id, rider, driver, status)`.
5. **High-level design.** Driver phone → gateway → index node chosen by a hash of the cell ID. Rider phone → request service → read 25 cells from the index nodes → ETA service for the 10 closest → claim in the driver state store → push the offer to the driver's gateway.
6. **Deep dive.** _Cells and rings:_ a position becomes a cell number; a search for a 1 km radius with 500 m cells reads the centre cell and 2 rings, which cannot miss a driver inside the radius. _Selecting versus choosing:_ the index only proposes candidates; the decision is the claim, a conditional write that sets the driver from free to offered with an expiry of 12 seconds only if the driver is still free, and stores the offer's ID. If it fails, the service takes the next candidate, up to 10 attempts in all. _Offer transitions:_ accept succeeds only if the driver is offered with the same ID and the offer has not expired; decline and expiry free the driver only if the stored ID matches, so a late accept or release for an old offer changes nothing, and the old driver's app is told that the offer expired; the ride is created only by a successful accept, and a repeated accept is ignored. _Offers:_ one driver at a time; on decline or after 12 seconds the claim is released and the next candidate is tried, up to 4 offers, then "no driver" is pushed to the rider. Before each later offer the claim step re-checks the candidate's position time, so a position that has become older than 10 seconds is skipped. _Freshness:_ every stored position has its time; the search skips positions older than 10 seconds. _Updates:_ a driver who changes cell is removed from the old cell and added to the new one.
7. **Failures.** An index node lost: its cells are given to other nodes after 5 seconds and refill with the drivers' next updates, so an area can miss drivers for about 10.5 seconds; claims are in the driver state store, so offers survive. Two riders choose the same driver: one conditional write fails and that rider takes the next candidate. A driver does not answer: the offer expires after 12 seconds. A hot cell: different cells are spread over nodes by hash, but one cell stays on one node, so a cell beyond a node's limit must be split into finer cells. More than 400 requests per second: the request service queues them, N1 is missed for the waiting requests, and an alert is raised.
8. **Summary.** F1 by updates to the index; F2 by the cell search; F3 by the conditional claim; N1 by 305 ms of measured steps (395 ms with 9 failed claims); N2 by 12-second offers, at most 4 and at most 10 claim attempts, 49.0 seconds with the final message; N3 by the 10-second window and 9.5 seconds at worst with one lost update; N4 by 6 nodes, cells refilled in 10.5 seconds and claims in a separate store.

**Answer:** Drivers' positions go into an in-memory grid of 500 m cells on 6 nodes (14,375 writes per second, 5 nodes enough after a loss), and a ride request reads 25 cells, ranks about 10 candidates by ETA and claims one with a conditional write on a small replicated store, so a driver is never offered to two riders. The first offer arrives in about 305 ms when the first claim succeeds, the rider hears "no driver" within 49.0 seconds at worst, and positions older than 10 seconds are never used.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why is scanning every driver a poor way to find nearby drivers, and what does a grid of cells give instead?
2. Cells are 500 m and the radius is 1 km. How many rings and how many cells must a search read, and why is one ring not enough?
3. 200,000 drivers send a location every 5 seconds, 20% of updates change cell and cost two writes, a node handles 8,000 writes per second, and the busiest node takes 1.5 times the average. How many nodes survive the loss of one?
4. Two riders are shown the same nearest driver at the same moment. How does the design give the driver to only one, and why is a lock around the whole city a poor choice?
5. Why must positions older than a freshness window be ignored, and what happens to a driver whose update is lost once, or twice in a row?
6. Why keep the location index in memory without copies but the driver state in a replicated store?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A scan compares the rider with every driver, so cost grows with the fleet and the request rate: 200,000 × 1,000 = 200 million computations per second. A grid reads only the cells around the rider and their drivers (Problem hook; Complexity table).
2. The rider may stand at the edge of the centre cell, so k rings reach only k × 500 m beyond it; 1 km needs k = 2, which is (2 × 2 + 1)² = 25 cells. One ring reaches 500 m only, so a driver 800 m away could be missed (Key terms; Complexity).
3. 40,000 updates per second × 1.2 = 48,000 writes per second; 1.5 × 48,000 ÷ n ≤ 8,000 gives n ≥ 9; after a loss n − 1 ≥ 9, so 10 nodes (Complexity).
4. Each rider tries a conditional write that sets the driver from free to offered only if the driver is still free; one succeeds and the other takes the next candidate. A lock for the whole city makes claims for different drivers wait for each other, although they never conflict (Common mistakes; Worked example, step 6).
5. A driver whose phone stops sending leaves a position that looks current. With updates every 4 s, 1 s of delay and 0.5 s of indexing, a position is at most 5.5 s old, 9.5 s after one lost update (still used); once a sample is older than 10 s it is ignored, so after two lost updates the driver drops out 0.5 s after the second update should have arrived, until a new one comes (Edge cases; Worked example, step 2).
6. Positions are replaced every few seconds and rebuild from the next updates, so losing them for a few seconds is acceptable and copies would only cost writes. A claim is a decision about a person; losing it could offer a driver twice or drop an offer, so it lives in a replicated store with a conditional write (When to use; Edge cases).
