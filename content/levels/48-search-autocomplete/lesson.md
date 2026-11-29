# Search Autocomplete

## Learning objectives

- Apply the full design routine to a search box that suggests completions while the user types.
- Answer a prefix quickly with a trie that stores the best candidates at every node, and say why scanning a database or all matches at request time falls short.
- Keep suggestions fresh without touching the live index: count query logs in windows, build a new index snapshot, check it and switch to it.
- Size the system from request rate, cache hit rate, lookups per server and memory, and bound the delay before a new popular query appears.

### Key terms

- **Prefix.** The characters typed so far, normalised (lower case, trimmed, single spaces) and cut at a stated length.
- **Trie.** A tree in which each step down adds one character, so every prefix is a node and its queries are below it (trees, Level 8).
- **Candidate list.** The best few completions (here 8) stored at every node, ranked by a score. A lookup walks down one node per character and reads the list; it never scans the queries below.
- **Query log.** One line per search, written by the search service. It is the input for ranking.
- **Counting window.** A fixed period (here 10 minutes) whose log lines are counted into per-query totals.
- **Index snapshot.** A complete, read-only copy of the trie with its candidate lists, built from the counts. Servers answer from one snapshot and switch to a newer one in a single step.
- **Edge cache.** A cache close to users, keyed by the prefix, that keeps an answer for a short time (its time to live, SD 3).
- **Debounce.** The app waits a short pause (here 120 ms) after the last keystroke before it sends a request.
- **Blocklist.** Queries that must never be suggested. It is applied when an answer is built, so it works at once on an existing snapshot.

## Problem hook

A shop adds a search box that suggests completions. The first version runs `SELECT query FROM searches WHERE query LIKE 'ha%' ORDER BY count DESC LIMIT 5` on every keystroke. With 2,000 users typing at once, the database scans millions of rows for the prefix "h" again and again, and the suggestions arrive after the user has already finished typing. The team caches answers per user, but each user types only a few prefixes, so the cache rarely helps. A new product goes viral and takes a day to appear in the suggestions, and one suggestion turns out to be offensive and cannot be removed without a rebuild.

These are four problems: a fast answer for every prefix, load that grows with every keystroke, freshness, and control over what is suggested. The design question is what is precomputed, where it is kept, and how often it is replaced.

## Intuition

Think of a librarian with a box of divider cards. Behind the card "ha" is a short list of the five most borrowed titles that start with "ha"; behind "har" another list. A visitor says the first letters and the librarian reads one card; she never goes through the shelves. Every evening a helper counts the day's loans and writes a new set of cards in a separate box. When the new box is complete and looks right, the librarian swaps boxes. A title the library must not recommend is crossed out on the list as she reads it, so it disappears at once, without rewriting any card.

**A link to earlier levels.** Trees come from Level 8; load balancing and spreading load over servers from SD 2; caching, time to live and CDNs from SD 3; replication and copies of data from SD 6; queues, batch work and retries from SD 7; partitioning from SD 8; overload and failing open from SD 11; search indexes from SD 14.

## When to use

- **A trie with a candidate list per node:** whenever the answer depends only on a prefix and must come back in a few milliseconds, such as suggestions, contact search and command completion.
- **An edge cache keyed by the prefix:** whenever many users type the same short prefixes, which holds for suggestions because popular queries dominate.
- **Counting in windows and building a snapshot:** whenever the ranking may be a few minutes old and the live index must never be half updated.
- **A check before switching:** whenever a bad build would reach every server at once.
- **A filter when the answer is built:** whenever something must disappear faster than a rebuild.

## Template code

There is no code in this level. Apply the **routine** with these questions for a suggestion service:

```text
1. Requirements: what is suggested, how many, from which prefix length,
   latency target, freshness target, filtering, what is out of scope
   (such as personal suggestions).
2. Estimates: requests per second, edge cache hit rate, requests that
   reach servers, servers, index size and memory (two copies during a
   switch), log lines per window, storage of logs.
3. API: suggest(prefix) returning up to 5 completions; the search service
   writes one log line per search.
4. Data model: query -> score; the trie with a candidate list per node;
   snapshots with a version; a blocklist.
5. High-level design: phone -> edge cache -> suggestion servers (the
   whole snapshot in memory); query log -> counting job -> index builder
   -> snapshot store -> servers.
6. Deep dive: the lookup, the window pipeline and the switch, the
   blocklist, answers that arrive out of order.
7. Failures: a server lost, the edge cache lost, a failed or bad build,
   the log pipeline late.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions: 100 million daily users, 5 searches a day each, and 5 suggestion requests per search after debouncing; peaks 3 times the average; an edge cache that answers 80% of requests; a server that answers 5,000 lookups per second from memory; a load balancer that gives the busiest server at most 1.2 times the average; 10 million kept queries of about 30 characters.

**Requests.** 100,000,000 × 5 × 5 = 2.5 billion a day; 2,500,000,000 ÷ 100,000 seconds = 25,000 per second on average, and 3 × 25,000 = 75,000 at peak. With 80% answered at the edge, 20% × 75,000 = 15,000 per second reach the servers.

**Servers.** One server handles 5,000, but the busiest takes 1.2 times the average, so 1.2 × 15,000 ÷ n ≤ 5,000 gives n ≥ 3.6: 4 servers. After the loss of one, 3 remain and the busiest would take 1.2 × 15,000 ÷ 3 = 6,000, over 5,000, so 5 servers are needed (4 remain, and the busiest takes 4,500).

**Memory.** The 10 million queries share prefixes; suppose the trie has 60 million nodes of 40 bytes each (8 candidate references and a child link). 60,000,000 × 40 bytes = 2.4 GB. During a switch a server holds the old and the new snapshot: 4.8 GB.

**Logs.** 100,000,000 × 5 = 500 million searches a day; at 100 bytes a line that is 50 GB a day.

**Typing.** Typing "weather" in about a second sends 7 requests without a pause rule and about 2 with a 120 ms debounce.

| Method                           | How                                         | Fails when                                                                                        |
| -------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Database `LIKE 'prefix%'`        | scan or range read on every keystroke       | the prefix is short, so the read touches millions of rows, and the request rate hits the database |
| Sorted list, then scan the range | binary search, then rank all queries below  | a prefix such as "a" has a range of a million queries to rank within a few milliseconds           |
| Trie with a candidate list       | walk one node per character, read 8 entries | memory is short, or the ranking must change faster than a rebuild                                 |

## Common mistakes

- **Querying the main database on every keystroke.** Request volume is several times the search volume, and short prefixes touch the most rows. Serve from a precomputed index in memory.
- **Ranking at request time.** Collecting and sorting everything below "a" is slow. Rank when the snapshot is built and store the best candidates at each node.
- **Updating the live index on every search.** Each search would change up to 20 nodes and their lists on every server. Count in windows and replace the snapshot.
- **Switching to a snapshot that was not checked.** A broken build reaches every server at once. Compare it with the current snapshot first (for example, at least 90% of its nodes) and keep the old one if it fails.
- **Sizing memory for one copy.** During a switch a server holds two. Size for both.
- **Caching per user.** A user types few distinct prefixes, so the hit rate is low. Key the cache by the prefix.
- **Showing a late answer.** Answers can arrive out of order. Show an answer only if its prefix equals the text now in the box.
- **Letting the box depend on suggestions.** If suggestions fail, the user must still be able to type and search.

## Edge cases

- **Very short prefixes.** "a" is asked more than any other prefix. The edge cache answers it, and the candidate list at one node serves everyone, so it costs almost nothing.
- **Unknown prefixes.** A prefix with no node returns an empty list; the box shows nothing and the search still works.
- **A server is lost.** The balancer stops sending to it. With 5 servers in the example, the 4 that remain take at most 4,500 each, within 5,000. Replace the server by loading the latest snapshot.
- **The edge cache is lost.** All 75,000 requests per second would reach 5 servers that handle 25,000. The servers reject the excess, the app times out after 150 ms and shows no suggestions, and searching works. This is failing open (SD 11).
- **A failed build.** The old snapshot keeps serving, the freshness target is missed, and an alert is raised. Nothing is half switched.
- **A bad build.** The check fails and the snapshot is not switched; or, if a problem is found later, servers switch back to the previous snapshot, which is kept.
- **A harmful suggestion.** The blocklist is sent to every server and applied when the answer is built. Each node keeps 8 candidates and the answer returns the first 5 that pass the filter; if more than 3 of the 8 are blocked it returns fewer than 5, which the app accepts. Cached answers disappear when their entries expire.
- **Two users, one prefix.** The answer is the same, so one cache entry serves both. Personal suggestions are a different design.
- **Typing fast.** The debounce and cancelling the earlier request keep the number of requests low; the app also ignores a request whose prefix is no longer the text in the box.
- **A trending query.** It reaches a candidate list only if its score is among the best 8 of that prefix, after the window in which it became popular is counted and the next snapshot is built, so the delay is bounded by the window, the log delay, the build, the check, the copy, the switch and the cache entry's lifetime.

### Extension (optional): personal suggestions

A suggestion based on one user's history cannot come from the shared edge cache. A common design merges a short personal list, kept near the user, with the shared list. It is a separate service with its own data and privacy rules.

## Worked example

**Problem:** Design the search suggestions of a recipe website. 20 million daily users, 6 searches a day each; measured: 5 suggestion requests per search, after the app waits 120 ms for the user to pause; measured peak: 20,000 requests per second. An edge cache keyed by the typed prefix answers 75% of requests (measured) and keeps an entry for 5 minutes. The other requests go to suggestion servers. Each server holds the whole index in memory and answers at most 2,500 lookups per second (measured); a load balancer sends each request to a random server, and the busiest server takes at most 1.2 times the average. The score of a query is its number of searches in the last 24 hours, and the index holds the 8 million queries with a score of at least 3 (measured); measured: 60 million trie nodes of 40 bytes each, with the 8 best candidates at every node. A server has 8 GB for the index. A log line is about 100 bytes. Suggestions must reach the phone within 100 ms of the request leaving it when the load is within the limits and no failure is in progress: the network round trip between phone and edge takes up to 60 ms and the edge lookup 2 ms; on a miss, the round trip between edge and server takes 15 ms, the balancer 2 ms, the wait at the server at most 8 ms and the lookup 1 ms. A query whose score reaches the 5 best of a prefix must appear in that prefix's suggestions within 30 minutes when the pipeline is healthy: log lines reach the counting job within 1 minute of the end of a window, and logs are counted in windows of 10 minutes, keeping one count per window for the last 24 hours (older windows are dropped); at peak a window holds 2.4 million log lines, a counting worker reads 200,000 lines per second and 2 workers run together, rebuilding the index from the counts takes 3 minutes (measured), the check of a new snapshot takes 30 seconds, it is copied to every server at the same time, at 100 MB per second to each, and the switch reaches every server within 10 seconds. A harmful suggestion must disappear within 10 minutes of being blocked: a blocklist reaches every server within 1 minute and is applied when the answer is built. Design the suggestions.

**Solution:**

1. **Requirements.** (F1) While the user types, suggest up to 5 completions of the typed prefix. (F2) Rank them by the number of searches in the last 24 hours. (F3) Do not suggest a blocked query once the blocklist has reached the servers and cached answers have expired. (N1) Suggestions reach the phone within 100 ms of the request leaving it, under the stated healthy conditions. (N2) A query whose score reaches the 5 best of a prefix appears in that prefix's suggestions within 30 minutes when the pipeline is healthy; otherwise an alert is raised. (N3) A blocked suggestion disappears within 10 minutes. (N4) If suggestions fail, typing and searching still work. A query is eligible when its score is at least 3 and it is among the best 8 of the prefix. Out of scope: personal suggestions, spelling correction, languages other than one.
2. **Estimates.** Requests: 20,000,000 × 6 × 5 = 600 million a day, 6,000 per second on average, 20,000 at peak (measured). Reaching servers: 25% × 20,000 = 5,000 per second. Servers: 5,000 ÷ 2,500 = 2 at least; with the busiest at 1.2 times the average, 1.2 × 5,000 ÷ n ≤ 2,500 gives n ≥ 2.4, so 3; after the loss of one, 1.2 × 5,000 ÷ (n − 1) ≤ 2,500 gives n − 1 ≥ 2.4, so 4 servers (with 3 left, the busiest takes 1.2 × 5,000 ÷ 3 = 2,000). Memory: 60,000,000 × 40 bytes = 2.4 GB; two snapshots during a switch 4.8 GB, within 8 GB. Logs: 120,000,000 searches × 100 bytes = 12 GB a day, 360 GB for 30 days. Latency: a hit takes 60 + 2 = 62 ms; a miss 60 + 2 + 15 + 2 + 8 + 1 = 88 ms; both within 100. Freshness, worst case when healthy: a query reaches the 5 best just after a window closes, so it waits 10 minutes; its log lines arrive within 1 minute; counting 2.4 million lines at 2 × 200,000 = 400,000 per second takes 6 seconds; the rebuild 3 minutes; the check 30 seconds; the copy 2.4 GB ÷ 100 MB per second = 24 seconds; the switch 10 seconds; and the last old answer may sit at the edge for 5 more minutes: 10 + 1 + 0.1 + 3 + 0.5 + 0.4 + 0.17 + 5 ≈ 20.2 minutes, within 30. Blocklist: 1 minute to reach servers plus up to 5 minutes for edge entries to expire = 6 minutes, within 10.
3. **API.** `suggest(prefix)` returns up to 5 completions, and the answer carries the prefix it answers. The search service writes `(time, normalised query)` to the log for every search.
4. **Data model.** A trie where each node holds up to 8 candidates (query reference and score) and its children; a query table `query → score`; snapshots with a version number in a snapshot store; the blocklist as a set of queries; windowed counts `(window, query) → count`.
5. **High-level design.** Phone → edge cache keyed by the normalised prefix → on a miss, a load balancer → one of 4 suggestion servers holding a snapshot in memory. In the background: query log → counting job per window → index builder → snapshot store → servers.
6. **Deep dive.** _Lookup:_ normalise the prefix, walk one node per character, read the node's 8 candidates, drop blocked ones, return the first 5. _Pipeline:_ every 10 minutes the counting job stores the window's counts and drops windows older than 24 hours, so a score is the sum of the last 144 windows; the builder writes a new snapshot; it is checked (at least 90% of the current snapshot's nodes, every candidate list sorted) and then copied to every server, which loads it beside the current one and switches in one step; the previous snapshot is kept for a switch back. _Blocklist:_ pushed to every server and applied when an answer is built. _App:_ debounce 120 ms, cancel the earlier request, show an answer only if its prefix equals the text now in the box, and give up after 150 ms.
7. **Failures.** A server lost: the 3 that remain take at most 2,000 each, within 2,500. The edge cache lost: 20,000 requests per second would reach 4 servers that handle 10,000, so they reject the excess; phones show no suggestions and searching works (N4). A failed build: the old snapshot keeps serving, N2 is missed, an alert is raised. A bad build: the check stops the switch. A late log pipeline or a slow build: suggestions are older than the 20.2-minute bound but still correct, N2 is missed, and an alert is raised.
8. **Summary.** F1 and F2 by the trie with candidate lists; F3 and N3 by the filter and entries that expire within 5 minutes; N1 by 88 ms of measured steps; N2 by windows of 10 minutes and about 20.2 minutes in the worst case when healthy; N4 by failing open and the 150 ms limit.

**Answer:** A trie with the 8 best candidates at every node, held whole in memory on 4 servers behind a prefix-keyed edge cache, answers 20,000 requests per second with only 5,000 reaching the servers and the longest answer taking 88 ms. A pipeline counts logs in 10-minute windows, builds and checks a new snapshot, and switches servers to it, so a query that reaches the best 5 of a prefix appears within about 20.2 minutes at worst when the pipeline is healthy; a blocklist applied when the answer is built removes a harmful suggestion within 6 minutes.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why is a database query with `LIKE` on every keystroke a poor design, and what does a trie with a candidate list at each node give instead?
2. Why store the best candidates at each node instead of ranking the queries below the prefix when the request arrives?
3. At peak 75,000 requests per second arrive, the edge cache answers 80%, a server handles 5,000 lookups per second and the busiest server takes 1.2 times the average. How many servers are needed to survive the loss of one, and why is 4 not enough?
4. Why count the logs in windows and build a snapshot instead of updating the live index on every search, and what decides how long a new popular query takes to appear?
5. Why must a server have memory for two snapshots, and what check happens before the switch?
6. Why must the app ignore an answer whose prefix no longer matches the box, and what should the user see if suggestions fail?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Requests are several times the searches, and a short prefix such as "h" touches millions of rows, so the database is overloaded and answers arrive too late. A trie lets a lookup walk one node per character and read a stored list, so the cost depends on the prefix length, not on how many queries match (Problem hook; Complexity table).
2. Ranking everything below "a" at request time means reading and sorting up to millions of queries within a few milliseconds. Building the lists once per snapshot moves that work out of the request (Common mistakes; Complexity).
3. 20% × 75,000 = 15,000 reach the servers. With 4 servers, one lost leaves 3 and the busiest would take 1.2 × 15,000 ÷ 3 = 6,000, over 5,000. With 5 servers, 4 remain and the busiest takes 1.2 × 15,000 ÷ 4 = 4,500 (Complexity; Edge cases).
4. One search would change up to 20 nodes and their lists on every server, with locking on the live index. A window groups many searches into one build and one switch. The delay is the window, the log delay, the counting, the rebuild, the check, the copy, the switch and the lifetime of an edge entry: in the example 10 + 1 + 0.1 + 3 + 0.5 + 0.4 + 0.17 + 5 ≈ 20.2 minutes (Common mistakes; Worked example, step 2).
5. The server answers from the old snapshot while it loads the new one, so both are in memory: 2 × 2.4 GB = 4.8 GB in the example. Before the switch, the snapshot is compared with the current one (at least 90% of its nodes, lists sorted); if the check fails the old one stays (Complexity; Edge cases; Worked example, step 6).
6. Answers can arrive out of order, so an old answer for "ha" could replace the answer for "har". The app shows an answer only if its prefix equals the text now in the box. If suggestions fail or are slow, it shows none after 150 ms and typing and searching continue (Common mistakes; Edge cases).
