# System Design animation labs: implementation self-review

Scope: SD 3, SD 4, and SD 7 only. The [rollout plan](system-design-animation-labs.md) covers all 26 lessons. This is an author review, not independent approval.

| Area        | Result                                                                                                                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Placement   | The lookup gates the panel to internal levels 30, 31, and 34 under Visualize. Existing walkthrough, practice, and grading remain in place.                                                                                 |
| State       | The SVG depicts deterministic, bilingual frames. Visual motion does not decide inventory, cache, or queue outcomes. On route changes the panel remounts; stepping, reset, and scenario switches cancel scheduled playback. |
| Motion      | A moving parcel depicts the successful purchase, moving pulses depict request paths, and queue items remain countable. Reduced-motion CSS hides moving elements; state, arrows, and narration stay visible.                |
| Correctness | The unsafe inventory run has two approvals after stale reads; the atomic run has one. Cold cache makes one origin read; warm makes none. Both queue runs account for all four jobs.                                        |
| Evidence    | Standalone fixture assertions and formatting passed locally. The PR includes six component tests for mapping, the three scenarios, playback, and Vietnamese UI. A full build and browser review are separate checks.       |

## Owner review

On desktop and at 360 px, open Visualize on SD 4, play both scenarios, and check that the highlighted route and parcel are clear without rushing the caption. Try Previous, Next and Reset, then switch to Vietnamese. Repeat with SD 3 and SD 7. Confirm that an untargeted lesson has no added lab. With reduced motion enabled, verify all state remains readable without moving pulses or parcel.

## Deliberately out of scope

No production changes, new dependencies, shared content schema, scoring changes, or animated hints inside assessments. The nine richer follow-up scenes and the eleven existing-walkthrough treatments stay separate from this pilot.
