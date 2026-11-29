# Mock System Design Interviews

## Learning objectives

- Run a timed mock from an unseen prompt with the full routine, a clock and no headings to lean on.
- Match the depth of the answer to the track: a junior design scoped to one service, or a mid-level design with several services, consistency, failure and cost trade-offs.
- Check your own answer against the rubric before you read the feedback: five categories, the pass standard and the cap for a broken hard requirement.
- Use the feedback and the reference design to choose the next unseen prompt, and know when you are ready for a track.

### Key terms

- **Mock.** A timed practice interview on a prompt you have not seen, graded with the design rubric. It tests the routine; it does not teach new components.
- **Track.** The level of the interview. **Junior:** one service with a cache, a database and a queue. **Mid-level:** several services, consistency, failure and cost trade-offs. **Advanced (optional):** distributed storage deep dives, after Level 52.
- **Unseen prompt.** A prompt whose story, numbers and hard requirement you have not worked on before. A different prompt of the same track follows a failed mock.
- **Hard requirement.** A stated target that the design must meet, such as a time limit or "no seat sold twice". A design that breaks one scores at most 60 and does not pass.
- **Rubric.** Five categories with points: requirements and scope 20, estimation 15, high-level design 25, data and scaling 20, trade-offs and failures 20; 100 in all.
- **Pass standard.** At least 70 of 100 points and at least half of the points in every category.
- **Ready.** A learner is ready for a track after passing three unseen mocks of that track.
- **Time box.** A fixed number of minutes for each step of the routine, so the interview ends with a complete design.

## Problem hook

A candidate has done well on every case study. In the mock, the prompt is new and has no headings. She starts drawing at once, spends 25 of the 45 minutes on boxes and arrows, and never writes the number the prompt gave her: replies within 200 ms. Her design has a cache, a queue and a replica, and the answer to "what happens when the database is down?" arrives with two minutes left. The grader scores her design well, but the design cannot meet the 200 ms limit, so the total is capped at 60 and the mock does not pass.

Her knowledge was enough. What failed was the routine: no requirements with numbers, no clock, and a design that was never checked against the prompt's hard requirement.

## Intuition

Think of a driving test. In lessons you practised each skill alone: parking, junctions, motorways. On the test day the examiner picks the route, you drive it in a fixed time, and a few mistakes end the test at once (running a red light) while others only cost points. Nobody passes by driving beautifully for ten minutes and then forgetting to look in the mirror. A mock works the same way: the prompt is chosen for you, the time is fixed, one broken hard requirement ends the attempt, and the routine is what you are being tested on, not your knowledge of one more component.

**A link to earlier levels.** The routine comes from Level 42 (SD 15); the case studies in Levels 43 to 51 show it applied; the estimates, queues, caches, databases and failure analysis come from SD 1 to SD 14; consistency and partitioning from SD 8 and SD 9. Level 52 is not required.

## When to use

- **Junior mock:** after the junior track (SD 1 to SD 9, SD 11, SD 14 and SD 15 core material) and the case studies of SD 16 to SD 20; scope the answer to one service.
- **Mid-level mock:** after the whole of SD 1 to SD 15 and the case studies of SD 16 to SD 24; expect several services and conditions on every failure.
- **A second mock of the same track:** after a mock that does not pass, read the feedback and the reference design, fix the weakest category, then try a different unseen prompt.
- **Self-grading before feedback:** after every mock, score each category yourself; a gap between your score and the grader's shows which step you cannot judge yet.

## Template code

There is no code in this level. Use the routine of Level 42 with a clock and a self-check:

```text
Clock for 45 minutes (check the time at each mark):
 0-5   1. Requirements and scope: numbers for load, latency, freshness;
          write down every hard requirement the prompt states.
 5-10  2. Estimates: requests per second (average and peak), storage,
          the number of nodes.
10-13  3. API.
13-17  4. Data model: records, keys, the queries.
17-25  5. High-level design: one request from the client to the store.
25-35  6. Deep dive on the part where the hardest requirement is.
35-40  7. Failures: what fails, under which condition, what users see.
40-43  8. Summary: each requirement and how it is met.
43-45  Buffer: read the hard requirements once more against the design.

Self-check after the interview:
 - Is every hard requirement from the prompt met by a number or a mechanism?
 - Does each category have at least half of its points?
 - Did extra components earn anything? (They do not.)
```

## Complexity

The rubric is the cost model. Assumptions: a mock is graded out of 100 with the five categories below; it passes with at least 70 points and at least half of the points in every category; a design that breaks a hard requirement scores at most 60.

| Category                | Points | Half (minimum) |
| ----------------------- | ------ | -------------- |
| Requirements and scope  | 20     | 10             |
| Estimation              | 15     | 7.5            |
| High-level design       | 25     | 12.5           |
| Data and scaling        | 20     | 10             |
| Trade-offs and failures | 20     | 10             |

Two examples. Scores of 18, 12, 22, 16 and 8 add up to 76, above 70, but trade-offs and failures has 8, below 10, so the mock does not pass. Scores of 14, 7, 20, 15 and 15 add up to 71, but estimation has 7, below 7.5, so it does not pass either. A strong total does not hide a skipped step.

| Way of spending the 45 minutes     | What it earns                           | Fails when                                                       |
| ---------------------------------- | --------------------------------------- | ---------------------------------------------------------------- |
| Draw first, ask later              | high-level design points                | requirements and estimation have under half of their points      |
| Follow the clock of the routine    | some points in every category           | one step runs long and failures or the summary are never reached |
| Spend 25 minutes on one deep dive  | a good deep dive                        | the other categories fall below half                             |
| Check hard requirements at the end | a design that meets every stated target | the check finds a break and no time is left to change the design |

## Common mistakes

- **Starting with boxes.** The first five minutes are for numbers; every later choice must follow from them.
- **Missing a hard requirement.** Copy each stated target into the requirements and look at it again before the summary; a break caps the total at 60.
- **Adding components for show.** A design that meets the prompt with fewer components earns full marks; shards, queues and extra services earn nothing by themselves.
- **Reciting a case study.** An unseen prompt has its own numbers and its own hard requirement; the design of Level 47 or 51 may not fit.
- **Listing failures without conditions.** A failure earns points for the reason and the condition (what fails, when, what users see), not for the count.
- **Running out of time.** Cut a step short before you skip it; a design with no failures or no summary loses a whole category.
- **Over-scoping a junior mock.** One service with a cache, a database and a queue is the whole scope; several services are for the mid-level track.

## Edge cases

- **The prompt looks like one you know.** Compare the numbers and the hard requirement; copy the method, not the answer.
- **The prompt is too big for 45 minutes.** Say what you leave out and why, in the requirements; a stated scope earns points, silence does not.
- **You get stuck on a number.** Say your assumption aloud, mark it as approximate and continue; correct it if a later step shows it was wrong.
- **A requirement changes midway.** Redo the estimate for the new number, then the one choice it affects; do not redraw everything.
- **A mock does not pass.** Read the rubric feedback, open the reference design, note the category with the fewest points, then take a different unseen prompt of the same track, never the same prompt again.
- **You passed with 70 to 75.** You are close to the line; in the next mock aim at the weakest category first.

### Extension (optional): advanced prompts

After Level 52, advanced prompts ask for distributed storage deep dives: placement, quorums, repair and the guarantees a client can rely on. They follow the same clock and rubric.

## Worked example

**Problem:** (Junior track.) Design an announcement board for a school with 3,000 students and 150 teachers, using the routine and the clock. Measured: each teacher posts about 4 announcements on a school day, each up to 2 KB; each student opens the board 5 times a day, and 60% of the opens fall in the 30 minutes before first class; a short peak is up to 4 times that average; the board shows the latest 50 announcements; a new announcement must be visible within 1 minute; a push notification must reach the 3,000 phones within 2 minutes of the post; the board must keep showing announcements for up to 10 minutes if the database is down; one server handles 300 page requests per second; a notification sender handles 50 messages per second; teachers post at most once in any minute across the school (measured); a sender that fails restarts within 30 seconds; a sweeper can scan the database every 10 seconds; the push is required in normal operation and with one failed server or sender, and the queue is replicated and assumed available; a page request with its reply takes at most 100 ms with the cache; there are 180 school days. Scope: one service with a cache, a database and a queue; no accounts for parents, no replies.

**Solution:**

1. **Requirements (0–5 min).** (F1) A teacher posts an announcement. (F2) A student sees the latest 50. (F3) Students get a push notification. (N1) Visible within 1 minute. (N2) Push within 2 minutes of the post. (N3) The board keeps showing announcements for up to 10 minutes with the database down. Out of scope: parents, replies, search.
2. **Estimates (5–10).** Reads: 3,000 × 5 = 15,000 a day; 60% of them in 1,800 s is 9,000 ÷ 1,800 = 5 per second; a short peak 4 times higher is 20 per second, far below 300 per server, so one server is enough and a second one is for failover. Writes: 150 × 4 = 600 a day, and at most one a minute at the peak. Storage: 600 × 2 KB = 1.2 MB a day; × 180 days = 216 MB. Push: 3,000 messages ÷ 50 per second = 60 seconds for one post; posts come at least a minute apart, so no backlog builds; a sender failure adds 30 seconds and the sweeper at most 10 more, so at most 100 seconds, within 2 minutes.
3. **API (10–13).** `POST /announcements {text}` (teacher, logged in) returns 201; `GET /announcements?limit=50` returns the latest 50.
4. **Data model (13–17).** `announcements(id, teacher_id, text, created_at, pushed)`; the query is "latest 50 by `created_at`" with an index on `created_at`.
5. **High-level design (17–25).** Phone → two servers behind a load balancer → one database with a replica. The latest 50 are cached as one item for 30 seconds and the cache is cleared when a teacher posts, so a new post is visible at once, and always within 30 seconds, inside N1. A post saves the row with `pushed = false` and adds a message to a queue; a sender takes messages from the queue and sends the push at 50 per second.
6. **Deep dive (25–35): the board when the database is down.** The servers keep the last list they served as a copy with no expiry. If the database does not answer, they return that copy, so reads continue for as long as the servers run, which covers N3's 10 minutes. A server that has just started has no copy until its first successful read, so a server joins the load balancer only after that read. Posts fail with an error during the outage, which is acceptable because N3 is about reading.
7. **Failures (35–40).** The database is down: reads return the last list, posts fail, and teachers see an error and retry later. A sender is down: its message returns to the queue and the sender restarts within 30 seconds, so the push takes 60 + 30 = 90 seconds at most. A server fails between saving a post and adding its message: the row has `pushed = false`, the sweeper adds the message within 10 seconds, and the push takes at most 10 + 60 = 70 seconds. One server is down: the other carries 20 per second with ease. The cache is lost: the next read refills it from the database, 5 reads per second on average.
8. **Summary (40–43).** F1 and F2 by the API and the index; F3 by the queue and the sender; N1 by clearing the cache on every post (30 seconds at most); N2 by 3,000 ÷ 50 = 60 seconds, 100 seconds at worst with a failure; N3 by the last list kept in each server. Rubric check: every number is from the prompt, no component is there for show, and each hard requirement has a mechanism.

**Answer:** The load is 20 requests per second at the peak and 216 MB a year, so two servers, one database with a replica, a cache of the latest 50 and one queue for the push messages are enough. Posts clear the cache; the sender needs 60 seconds for 3,000 phones; the last list stays in each server so reading survives a database outage. Nothing else is added.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does a mock test, and what does it not test?
2. Scores of 20, 14, 24, 19 and 9 add up to 86. Does the mock pass? Why?
3. The prompt says "replies within 200 ms". Where do you write it, and when do you check it?
4. Your design for a junior prompt has three services, two queues and a cache. What does the extra part earn?
5. Your mock did not pass. What do you do next?
6. When are you ready for the mid-level track?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A mock tests the routine on an unseen prompt under a clock: requirements with numbers, estimates, design, data, failures and a summary. It does not teach new components, and knowledge of a case study does not replace the routine (Key terms; Problem hook).
2. No. The total is above 70, but trade-offs and failures has 9, below the minimum of 10 (half of 20), and every category needs at least half of its points (Complexity).
3. In the requirements step as a hard requirement, then again in the buffer minutes against the design; a design that breaks it scores at most 60 (Template code; Common mistakes).
4. Nothing by itself: a design that meets the scope with fewer components earns full marks, and a junior mock is scoped to one service with a cache, a database and a queue (Common mistakes).
5. Read the rubric feedback and open the reference design, note the category with the fewest points, then try a different unseen prompt of the same track, never the same one (Edge cases).
6. After passing three unseen mocks of the mid-level track; passing the junior mocks does not count for it (Key terms; When to use).
