# How a Request Travels

## Learning objectives

- Follow one web page request from your browser to a server and back, step by step.
- Name where the time goes: finding the server, opening a connection, the distance the data travels, the work on the server, and the database.
- Tell latency (how long one request takes) apart from throughput (how many requests a system can handle each second).
- Estimate load with rough numbers, and say which numbers are approximations.
- Choose the first place to look when a page is slow.

### Key terms

- **Client and server.** The client is the program that asks (your browser or phone app). The server is a computer that answers. They talk over the network.
- **IP address.** The number that identifies a computer on the internet, like a street address for a house, for example `142.250.72.14`.
- **DNS (Domain Name System).** The internet's phone book. It turns a name such as `shop.example` into the IP address of the server. A **DNS resolver** is the server that does the lookup for you, usually run by your internet provider. It is a lookup step before the request, not a stop the request passes through.
- **Round trip.** A message going to the other side and the answer coming back. Its time (round-trip time, RTT) depends mostly on distance.
- **TCP connection.** The agreement between client and server to exchange data reliably, in order and without gaps. Opening one costs one round trip.
- **TLS.** The encryption behind `https://` and the lock icon in the browser. Setting it up costs one more round trip (TLS 1.3) or two (the older TLS 1.2).
- **HTTP request.** The message the browser sends: a method (`GET` to read, `POST` to send data), a path (`/products/42`), and headers (extra lines of information, such as the language the user prefers).
- **Cookie.** A small piece of data the server asks the browser to keep and send back in the headers of later requests, for example to remember that you are logged in.
- **Database.** The program that stores data on disk and answers questions about it, such as "the product with id 42".
- **Cache.** A fast copy of data kept close to where it is needed, so it does not have to be fetched again from the slower original.
- **CDN (content delivery network).** Many servers in cities around the world that keep copies of files such as images, so a user downloads them from a nearby city. Each of those servers is called an **edge server**.
- **Bottleneck.** The slowest or busiest step, the one that limits the whole system, like the narrow neck of a bottle.
- **Index.** An extra structure a database keeps so it can find rows quickly, like the index at the back of a book. A query on a column with no index may have to read every row. SD 4 covers indexes.
- **Latency.** How long one request takes, including any time it waits in a queue.
- **Throughput.** How many requests a system finishes per second.
- **Units of time.** 1 second = 1,000 milliseconds (ms). 1 ms = 1,000 microseconds (µs). 1 µs = 1,000 nanoseconds (ns). So 1 ms is a million ns.

## Problem hook

A small online shop works well for 200 customers at lunchtime. On a sale day, 20,000 people arrive in ten minutes, and the product page takes eight seconds to load. The team's first guess is "the server is too small". Before buying a bigger server, they need to know where the eight seconds go.

Every page load is a chain of steps. Each step adds time, and each step can also fail. Designing a system starts with drawing that chain and putting numbers on it.

## Intuition

Think of ordering food at a busy restaurant. You tell a waiter (the request), the waiter walks to the kitchen (the network), a cook checks the fridge (the cache) or fetches ingredients from the storeroom (the database), and the food comes back to you. The meal can be slow for many reasons: the walk, the queue in the kitchen, or a storeroom that is far away. Adding a second waiter does not help if the storeroom is the bottleneck.

Latency is how long you wait for one meal, including the time your order waits before a cook starts on it. Throughput is how many meals the restaurant serves per hour. When the restaurant is quiet, more waiters mostly raise throughput. When it is so busy that orders queue up, more waiters (or cooks) also cut the waiting time, so latency drops too.

**A link to Level 1.** Big-O asked how the work of an algorithm grows when the input grows. System design asks the same question about a whole system: when the number of users grows, which step's time or load grows fastest? That step is where to look first.

## When to use

Use this way of thinking whenever a user says "it is slow" or "it breaks under load":

- Write down the steps of one request, from the user's device to the data and back.
- Mark every step where the request travels or waits.
- Estimate the numbers for each step before deciding on a fix.

## Template code

There is no code in this level. Use this **design template** for any request. It is a simplified picture: real systems may skip some steps, add others, or send the answer by a different route.

```text
Setup (before the request, often reused later):
  DNS lookup: name -> IP address
  Open a connection: TCP, then TLS for https

Request and response:
  Client -> (load balancer) -> server -> (cache) -> (database)
  The answer comes back to the client.
  Steps in brackets appear only when the design has them.

For each step, write:
  1. What happens here?
  2. Rough time it adds (latency).
  3. What is the limit (requests per second, connections, memory)?
  4. What fails first when load grows?
```

## Complexity

In system design, "complexity" means **cost and limits**. Write these for every building block you add:

- **Latency added**: the time one request spends in this step, including waiting.
- **Throughput limit**: the most requests per second this step can handle.
- **Storage**: what data this step must keep, and for how long.
- **First failure**: what breaks first when load doubles.

Rough numbers that help with estimates (approximate, order of magnitude only). Each row is slower than the one above it, by very different amounts:

| Operation | About |
| --- | --- |
| Read from memory | 100 ns |
| Read from an SSD | 100 µs (= 100,000 ns) |
| Round trip inside one data center | 0.5 ms (= 500 µs) |
| Round trip across an ocean | 100–150 ms |

Compare the rows: an SSD read is about 1,000 times slower than a memory read; a round trip inside a data center is about 5 times slower than an SSD read; and a round trip across an ocean is about 200 to 300 times slower than one inside a data center. From memory to an ocean round trip is about a million times. Distance and waiting usually matter more than the speed of the code.

**Estimation shortcut.** A day has 24 × 60 × 60 = 86,400 seconds. We round it to 10⁵ (100,000) to make the division easy; the answer keeps the right size.

Example: 10 million users each make 10 requests a day.

1. Write the numbers as powers of ten: 10 million = 10⁷.
2. Requests per day: 10⁷ × 10 = 10⁸.
3. Requests per second: 10⁸ ÷ 10⁵. Dividing powers of ten means subtracting the exponents: 8 − 5 = 3. So the answer is 10³, about 1,000 requests per second on average.

Peak traffic is often several times the average, so plan for the peak, not the average.

## Common mistakes

- **Guessing the bottleneck.** Measure or estimate each step first. A slow database query is a different problem from a slow network.
- **Confusing latency with throughput.** A server can answer each request quickly and still handle too few requests per second.
- **Forgetting the round trips.** A new connection needs one to three round trips before the first byte of the page moves. Reusing an open connection removes that cost.
- **Planning for the average load.** Systems break at the peak, not at the average.
- **Ignoring distance.** A server on the other side of the world adds a fixed delay that no amount of extra hardware removes.

## Edge cases

- **One slow step dominates.** If the database takes 2 seconds and every other step takes 20 ms, a faster network changes almost nothing.
- **Cached responses.** A response served from a nearby cache skips most of the steps, so the same request can take very different times.
- **Timeouts.** A request that waits too long for one step should stop and report an error, not hang until the user gives up.
- **Retries.** A retry adds load at the exact moment the system is struggling. Plan retries with a limit and a delay between tries.

## Worked example

**Problem:** For a user in Ho Chi Minh City, the HTML of a product page arrives 800 ms after they press Enter. The server is in Singapore, and this is the user's first visit. Explain the likely parts of the 800 ms, and say what to measure first. (Images and scripts load after the HTML, so they are not part of these 800 ms.)

**Estimate the parts (approximate):**

1. **DNS lookup**: often 20–100 ms the first time, then cached, so later visits skip it.
2. **Connection setup**: TCP needs one round trip, and TLS one more (TLS 1.3) or two (TLS 1.2), so two or three round trips before any page data. Singapore is close to Ho Chi Minh City, so each round trip is about 20–30 ms. Two to three trips × 20–30 ms = 40–90 ms.
3. **Sending the request**: one more round trip passes before the first byte of the answer can arrive, about 30 ms.
4. **Server work**: the application code and database queries. Work it out from the other steps: steps 1, 2, 3 and 5 add up to at most about 100 + 90 + 30 + 60 = 280 ms, so the rest of the 800 ms, about 520 ms or more, is spent here.
5. **Sending the page back**: a small page from a nearby server arrives in tens of milliseconds, say about 60 ms.

After the HTML arrives, the images and scripts are separate requests. They make the whole page slower, so count them too, but they are not part of these 800 ms.

**What to measure first:** the time spent on the server (step 4), and then the number of separate requests for images and scripts. Network time is smaller here, and it can be reduced later with a data center closer to users or a CDN.

**Answer:** Most of the 800 ms is likely server work, not distance. Measure the server part before buying hardware.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. A page can feel slow even when the application code runs quickly. Why?
2. A news site serves readers in Vietnam from a server in Frankfurt, and the team adds a CDN. On a cache hit, what part of the journey is avoided for the cached file? What changes on a cache miss?
3. The same news site loads in 1.2 seconds for readers in Vietnam. A teammate wants to buy a faster database first. Why is that not the strongest first choice from these facts, and what would you measure to be sure?
4. Is DNS a server that your HTTP request passes through on its way to the website?
5. In a simplified model of a first visit, a page arrives after 100 + 3 × 30 + 50 + 20 = 260 ms. The server is 30 ms away. Explain each term.
6. A recipe site expects 200,000 readers who open about 5 pages each a day, with a peak 5 times the average, and one server handles 200 pages per second. Why can one server carry this load? Does that mean the site stays available if its only server fails?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Total time includes the network, not only the server: the DNS lookup, the round trips to open the connection, and the distance the data travels (Key terms; Complexity).
2. On a hit, an edge server near the reader sends its own copy, so that file does not travel from the faraway origin for this request. On a miss, the edge must first fetch the file from the origin, so that request is slow again, and a hit is not guaranteed for every request. Only what is cached skips the origin, so the team must decide which files are cached.
3. The facts point to distance and to content that is the same for every reader, which a CDN addresses. They give no timing breakdown, so a database problem is not ruled out. Measure each step of one request (DNS, connection, server work, the database query) to confirm where the time goes.
4. No. DNS is a lookup that happens before the request: it turns the name into an IP address. The request then goes to that address (possibly through a load balancer), not through the DNS resolver.
5. Up to 100 ms for the first DNS lookup; three round trips of 30 ms, two to open the connection (TCP, then TLS 1.3) and one to send the request and get the first answer; 50 ms of application work; and 20 ms for one database query. This is a simplified model, so real timings vary.
6. 200,000 × 5 = 1,000,000 pages a day. Dividing by about 100,000 seconds gives about 10 per second on average and about 50 at peak, far under the measured 200 (using 86,400 seconds gives about 12 and 58, also fine). Capacity is not availability: if the only server stops, nobody is served, so the single server is the single point of failure.
