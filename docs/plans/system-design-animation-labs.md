# System Design animation labs

Status: proposed rollout; owner review required before merging the feature PR.
Scope: the 26 System Design lessons (SD 1–26; internal levels 28–53) in [the level registry](../../content/levels.json) and [syllabus](../SYSTEM-DESIGN-SYLLABUS.md). Preserve the current lesson steps and assessment. No changes to scoring, gating, backend APIs, or production deployment.

## Lesson-by-lesson decision

| SD | Lesson | Treatment and scene |
| --- | --- | --- |
| 1 | Request journey | Light: highlight the current DNS, connection, or HTTP hop. |
| 2 | Load balancing | Light: highlight which healthy server receives a request. |
| 3 | Caching and CDNs | **Pilot:** compare a cold miss (origin read and fill) with a warm hit (no origin call). |
| 4 | Concurrent writes | **Pilot:** two clients read one item; compare unsafe checkout with an atomic conditional update. |
| 5 | API boundaries | Light: show the current service hop and response. |
| 6 | Replication | Rich follow-up: pause a replica, compare stale and updated reads, then catch up. |
| 7 | Queues | **Pilot:** contrast a burst entering an unbounded queue with a bounded queue rejecting excess work. |
| 8 | Partitioning | Light: highlight one shard assignment and the hot shard. |
| 9 | Consistency and availability | Rich follow-up: break the link and compare which side can accept writes under stated guarantees. |
| 10 | Cross-service transactions | Rich follow-up: show a failed payment and a compensating action releasing inventory. |
| 11 | Reliability and autoscaling | Rich follow-up: overlay traffic, capacity, and scale-out warm-up. |
| 12 | Observability | Keep charts and trace timelines rather than add a scene. |
| 13 | Security | Light: highlight allow/deny at the resource boundary in a defensive example. |
| 14 | Storage, search, IDs | Light: trace object upload or term lookup; leave ID comparisons tabular. |
| 15 | Interview method | Keep a checklist and estimation scaffold. |
| 16 | URL shortener | Light: show short-code lookup and the redirect path. |
| 17 | Rate limiter | Rich follow-up: tokens refill, a burst consumes them, and a later request is rejected. |
| 18 | Notifications | Light: trace one retry or a preference-based skip. |
| 19 | News feed | Rich follow-up: compare fan-out on write with fetching at read time for a large account. |
| 20 | Chat | Rich follow-up: disconnect, reconnect, and catch up on missing sequence numbers. |
| 21 | Autocomplete | Light: highlight the prefix path and timestamp of the top results. |
| 22 | Video streaming | Rich follow-up: bandwidth drops, the buffer falls, and a later segment changes bitrate. |
| 23 | Ride sharing | Light: highlight geographic candidates, then distinguish the selected match. |
| 24 | Ticket booking | Rich follow-up: reuse the contention motif, adding hold expiry and payment compensation. |
| 25 | Distributed key-value store | Light: reuse partition, replication, and failover walkthroughs. |
| 26 | Mock interview | Keep the timer and rubric; no animated hints in an active mock. |

## Delivery and feasibility

Implement SD 4, 3 and 7 first in one reviewable PR. All three use an opt-in React/SVG panel below the current Visualize walkthrough, inspired by the existing isometric renderer and the local Bank Account simulation. Local, deterministic steps carry the actual state; transitions only depict it. Start with a desktop/mobile-friendly static frame, explicit scene toggles and next/reset buttons, then add movement to emphasize the active path. No web requests, timer-driven business logic, new packages, or uploaded video. Eleven light entries should reuse existing walkthrough visuals rather than get another widget; this PR does not change those lessons. The nine rich follow-ups need their own reviewed scripts and fixtures before implementation.

## Static review and acceptance

- **Coverage:** every SD number appears exactly once (12 rich, including three pilots; 11 light; three unchanged).
- **Correctness:** a broken outcome is labeled as such. SD 4 must show that the two stale reads happen before either write; the fixed case approves exactly one order. SD 3 must not imply every read is warm; the preloaded cache is a stated assumption. SD 7 must show actual rejected work, not silently drop it.
- **Integration:** mount only on internal levels 30, 31 and 34, under Visualize. Do not replace the existing walkthrough, reveal answers in a Knowledge Check, or change data contracts.
- **Accessibility:** keyboard-operable native buttons, textual state alongside each scene, motion disabled with reduced-motion preference, no color-only distinction.
- **Verification:** test each scene's final outcome, reset, lesson mapping, and English/Vietnamese UI; run frontend typecheck, tests, and build where available. A visual review on desktop/mobile is still required if browser QA cannot be completed. Opening a PR is not approval to merge it.
