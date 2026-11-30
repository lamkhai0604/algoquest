# Learning Tracks — Design (T-724)

| Field | Value |
| --- | --- |
| **Task** | T-724 |
| **Decisions** | D-088, D-089, D-092 |
| **Status** | Proposed. Implementation starts after PO review of this design. |

## 1. Current behavior

- A level's unlock state comes from the best test score of level `n - 1` (`LevelRules.state`). Level 1 and every level from 28 are always open (`alwaysOpen`).
- A running level-up test blocks the start of any other test, in every level (`TestService.start`).
- System Design levels have no level-up test (D-092); the rule is written as `level < 28`.
- Saved progress (XP, attempts, tests, notes) is keyed by level number. Track membership is not stored.

## 2. Target behavior (D-088)

| Rule | Per track |
| --- | --- |
| Level sequence | Each track has its own ordered list of levels |
| First level | Open from the start |
| Unlock of level `n` | Depends only on the previous level of the same track |
| Level-up test | Whether a track has tests is a track property (algorithms: yes; System Design: no) |
| Running test | Blocks the start of another test only inside the same track |

Tracks today: **algorithms** (Levels 1–27), **system-design** (Levels 28–53) and **oop** (Levels 54–77, added in Sprint 25 without changes to the model). Discrete Mathematics is added as a track when its content exists; the model must not need changes for it.

## 3. Design

### 3.1 Track as content metadata, not stored state
Add a `track` field to each entry of `content/levels.json` (`algorithms`, `system-design`). Because membership is fixed by content, no database change and no data migration are needed. Level numbers, XP, attempts, tests and notes stay untouched, which satisfies "migrated without loss" by construction.

`phase` stays as the Learning Path section (1–4). Phases 1–3 map to the algorithms track and phase 4 to the system design track, but the two fields are independent so a later track can span a different set of phases.

### 3.2 Backend
- New `Track` value (id, `hasLevelTests`, ordered level numbers) built from `levels.json` by the content catalog.
- `LevelRules.state(...)` takes the previous level **of the same track**. The first level of a track is open. `alwaysOpen` and `FIRST_SYSTEM_DESIGN_LEVEL` are removed.
- `hasLevelTest(level)` reads the track property instead of `level < 28`.
- `TestService.start` blocks only when the running test belongs to the same track as the requested level.
- `ContentValidator` checks: every level has a known track; levels of one track are consecutive in the list; level numbers inside a track are increasing.
- The level view returns `track`, so the frontend does not derive it from the number.

### 3.3 Frontend
- `hasLevelTest` and `FIRST_SYSTEM_DESIGN_LEVEL` in `levelLabel.ts` use the `track` field from the level view.
- The Learning Path groups by phase as today. No visual change in this task.

### 3.4 Records
- SRS FR-02 item 2: "The first level of each track starts Open; every other level starts Locked."
- SRS FR-10 gains item 6: "Unlock and test blocking apply within a track. A running test blocks only another test in the same track. A track may have no level-up tests (System Design, D-092)."
- D-092 note that the rule moves to the track property.

## 4. Tests

| Case | Expected |
| --- | --- |
| Algorithms Level 2 with no Level 1 test | Locked |
| System design Level 29 with no test on Level 28 | Open |
| A running algorithms test, start a system design level | Allowed (no test exists, so no conflict) |
| A running test in track A, start a test in track B (when B has tests) | Allowed |
| A running test in track A, start another test in A | 409 with the blocking test |
| `levels.json` with a level of an unknown track | Content validation error |
| Existing progress after the change | Same XP, scores and states for Levels 1–27 |

## 5. Risks

- The database allows one unsubmitted test per user. Only the algorithms track has tests today, so this does not matter yet. When a second track gets tests, the unique index must become per user and track, which needs a track column on the tests table.
- A second track with tests does not exist yet, so the "other track" cases are covered by unit tests with a test catalog, not by the real content.
- Level-number ordering assumptions elsewhere (`best.get(number - 1)` in `GameService`) must be replaced everywhere; the review lists every use before the change.

## 6. Open questions for the PO

1. The map shows System Design and OOP after the algorithm phases for now (OOP section added in T-757). Reordering the map to the order of D-089 stays in a separate task.
2. Should the track id appear in URLs (`/tracks/system-design/levels/28`)? Recommendation: no, keep current URLs.
