# Content Guide — AlgoQuest

How lessons and problems are written (D-020). Status: **Approved** — PO, 2026-11-06.

## 1. Rules for all content

- Written in plain English for a beginner; short sentences; one idea per paragraph.
- **Self-written.** Never copy LeetCode or any other site's problem text. Each problem may name a "similar LeetCode problem" for extra practice.
- Every problem is reviewed by the Product Owner before it is used in a test build.

## 2. Lesson template (one per level, Markdown + JSON)

| #   | Part            | What it contains                                                                         |
| --- | --------------- | ---------------------------------------------------------------------------------------- |
| 1   | Problem hook    | A starter problem and why the naive (brute-force) way is slow                            |
| 2   | Intuition       | An everyday comparison (e.g. a sliding window as a frame sliding along a row of numbers) |
| 3   | When to use     | Signals in a problem statement that point to this pattern                                |
| 4   | How it works    | Step-by-step walkthrough with Next/Back controls                                         |
| 5   | Template code   | Skeleton in JavaScript and Java                                                          |
| 6   | Complexity      | Time and space, with the reason                                                          |
| 7   | Common mistakes | Off-by-one, empty input, forgetting duplicates, ...                                      |
| 8   | Worked example  | One problem solved: the spoken explanation, then the code                                |
| 9   | Quick check     | 2–3 multiple-choice questions with explanations                                          |

Files: `content/levels/<n>-<slug>/lesson.md` (parts 1–3, 5–8 as Markdown) plus `walkthrough.json` (part 4 steps), `quick-check.json` (part 9), and `intuition.json` (one ungraded question shown after the Intuition section: `question`, `options`, `answer` index, `explanation`). Lesson Markdown may use pipe tables with a header row. A walkthrough step that exchanges two items sets `visual.swap` to their two indices. A linked-list walkthrough sets `visual.next`: one entry per cell, the index of the node that cell points to, or -1 for `null`; a prediction may hide the pointers with `"hides": ["next"]`. A binary-tree walkthrough sets `visual.tree: true`: cells are tree positions, the children of cell i are cells 2i + 1 and 2i + 2, `""` is no node, at most 31 cells (D-059). A system design walkthrough sets `visual.cells: []` and `visual.arch`: `nodes` (each with `kind` client, dns, cdn, lb, server, cache, db or queue, a `label` of at most 16 characters, a floor place `x` 0–10 and `y` 0–8, and an optional `state` hot or down), `links` as pairs of node indexes, a `path` of node indexes along links, and `drop: true` when the request is lost at the end of the path (D-079). Optional `flows` (up to 4 objects with `path` and `drop`) move more requests at the same time, and a node's optional `note` (at most 20 characters) shows a short state above its label (D-082). An Object-Oriented Programming walkthrough may set `visual.cells: []` and draw objects with `visual.objects` (T-758): up to 4 objects (`id`, `type`, up to 5 `fields` with `name` and `value`), up to 6 `refs` (`name` and `to`, the id of the object the variable points to, or `null`) and an optional `changed` ("id.field") that highlights the field that just changed. A prediction may hide a field as `id.field` or a reference by its name; the validator checks the limits and that every reference points to a drawn object. OOP levels are named `OOP n` (Level 54 is `OOP 1`); they have no problems and no level-up test (D-096). Design patterns levels (track `patterns`, phase 6, Levels 78 to 86) are named `DP n` (Level 78 is `DP 1`); they have no problems and no level-up test, and DP 1 opens after the quick check of the last OOP level (D-097). A level may also have an optional `pattern-card.json` (D-098) with `name`, `category` (`creational`, `structural` or `behavioral`), `intent`, `alsoKnownAs` (0 to 3), `useWhen` (1 to 4), `skipWhen` (1 to 4), `jdk` (`name` and `note`; mark an analogy as informal, or use the name `None claimed`), `sources` (ids `S1` to `S12` of the source ledger in the design patterns plan) and `related` (up to 3 look-alike patterns, each with `pattern` and `difference`). The card is shown above the Understand step and in the pattern catalog. System Design levels are named `SD n` in learner-facing text (Level 28 is `SD 1`, D-081); algorithm levels are named `Level n`. In a step with a prediction, the step title, the visible variables and the drawing must not give the answer away: give the step a neutral title and list in `hides` every variable that names the answer; the architecture diagram hides its path until the learner answers. The app shows answer options in a random order (D-084), so an option must never point at another by position, such as "both of the above". The frontend renders them; no MDX build step (D-033).

## 3. Problem file (JSON, `content/levels/<n>-<slug>/problems/<id>.json`)

```json
{
  "id": "L2-duplicate-badge",
  "level": 2,
  "difficulty": "Easy",
  "use": "practice",
  "status": "ready",
  "order": 1,
  "title": "Duplicate Badge",
  "statement": "A door scanner logs badge IDs ...",
  "examples": [{ "input": "[4, 7, 1, 7]", "output": "true" }],
  "constraints": ["0 <= length <= 10^5"],
  "answerKey": {
    "pattern": "Hash set to remember IDs already seen",
    "keyPoints": ["...", "..."],
    "timeComplexity": "O(n)",
    "spaceComplexity": "O(n)",
    "edgeCases": ["Empty array returns false"],
    "acceptableSlowerApproaches": ["Nested loops: O(n^2)"]
  },
  "hints": [
    "What does comparing every pair cost?",
    "Which structure answers 'seen before?' in O(1)?",
    "Create an empty set before the loop."
  ],
  "tests": [{ "input": [[4, 7, 1, 7]], "expected": true }],
  "starterCode": {
    "javascript": "function hasDuplicate(ids) {\n}",
    "java": "class Solution {\n  boolean hasDuplicate(int[] ids) {\n  }\n}"
  },
  "similarLeetCode": "Contains Duplicate"
}
```

- `use`: `practice`, `test`, or `hardTest`. Test problems never appear in lessons or practice.
- `status`: `ready` or `comingSoon` (placeholder: only `id`, `level`, `difficulty`, `use`, `title`).
- `order` (practice problems): position within the difficulty, starting at 1. Problems open in this order, one after another (D-042), so the first problem of each difficulty should be the gentlest.
- `answerKey`, `tests`, and solutions stay on the server (NFR-02).
- At least 8 hidden tests per problem, including every listed edge case.
- The backend validates every file at startup and in CI; invalid content fails the build (D-033).
- Test `expected` values are never sent to the browser; for JavaScript the browser only receives `input` (D-035).

**Linked-list problems (D-058).** Declare list parameters and results as `ListNode` in the Java starter code; the JavaScript starter takes and returns nodes `{ val, next }`. Tests write each list as an array of values (`[1, 2, 3]`, `[]` for an empty list). Binary trees (D-059) use `TreeNode` in the Java starter and `{ val, left, right }` in JavaScript; tests write a tree in level order with `null` for a missing child and no trailing `null`s (`[3, 9, 20, null, null, 15, 7]`).

## 4. Pattern challenges (optional, `content/levels/<n>-<slug>/patterns.json`, D-057)

A JSON array of challenges. The learner picks an approach and explains why; the label below decides whether the choice is correct, and the AI grades only the written reason.

| Field                               | Rule                                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `id`                                | `P<level>-<name>`, lowercase words joined by hyphens, unique across the content                 |
| `level`                             | The level of the folder                                                                         |
| `title`, `statement`                | Plain text; an everyday scenario, not a copy of a known problem (D-052)                         |
| `examples`, `constraints`           | At least one string each                                                                        |
| `approaches`                        | 3–4 items, exactly one `best`                                                                   |
| `approaches[].id`, `name`, `hint`   | Short; the hint is shown before answering and must not give the label away                      |
| `approaches[].label`                | `best`, `valid` (works but slower or uses more memory), or `unsuitable` (wrong or does not fit) |
| `approaches[].time`, `space`, `why` | Shown in the comparison after answering                                                         |

Write 2–3 challenges per level. The backend validates the file with the rest of the content. A Vietnamese version is optional: `locales/vi/patterns.json` keeps every id, label, order and count and translates only learner-facing text; the loader checks it against the English file (T-778, [MULTILINGUAL-CONTENT.md](MULTILINGUAL-CONTENT.md)).

### 4a. Design prompts (System Design levels, `content/levels/<n>-<slug>/designs.json`, D-085)

A JSON array of prompts. The learner writes a design under the prompt's headings, and the AI grades it with the syllabus rubric: requirements and scope 20, estimation 15, high-level design 25, data and scaling 20, trade-offs and failures 20. Early prompts (SD 1 to SD 14) use four headings: requirements, one estimate, components, one failure or trade-off. From Level 42 on, prompts use the eight steps of the design interview routine (T-699).

| Field             | Rule                                                                                                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `D<level>-<name>`, lowercase words joined by hyphens, unique across the content                                                                                                                                                               |
| `level`           | The level of the folder                                                                                                                                                                                                                       |
| `title`, `prompt` | Plain text; an everyday scenario the level's lesson prepares for                                                                                                                                                                              |
| `facts`           | At least one; every number a design decision depends on, labeled as approximate or measured where it matters                                                                                                                                  |
| `scope`           | At least one; what is in and out of the exercise                                                                                                                                                                                              |
| `criteria`        | At least one task-specific point for each of `requirements`, `estimation`, `design`, `data` and `tradeoffs`; shown only to the grader                                                                                                         |
| `fullMarkDesigns` | At least two different designs that earn full marks; shown only to the grader, so it does not reward one shape only                                                                                                                           |
| `reference`       | `assumptions`, `design` and `alternatives`; shown after a graded answer, never called the correct answer                                                                                                                                      |
| `form`            | Optional. `scaffold` (the default) for the four headings, or `routine` for the eight steps: requirements and scope, estimates, API, data model, high-level design, deep dive, failures, summary. Level 42 and every later level use `routine` |

Rules from the first review of design prompts:

- Every target the learner must meet (a time limit, an RPO, a capacity) is in `facts` or `scope`. Criteria explain how to recognize good answers and never add a requirement the learner cannot see; where several answers are acceptable they say "such as" or "or".
- Every capacity or latency claim follows from a stated measurement, not from an average alone. Give peak or burst figures, measured limits and delivery times where a decision depends on them.
- A full-mark answer needs only what the level and earlier levels teach. When a guarantee depends on later material, give it as a fact (for example, an atomic database operation) instead of expecting the learner to build it.
- The two `fullMarkDesigns` are different choices, not two explanations of the same design, and each includes an estimate and a trade-off, so either would earn every category's points.
- A rejected option in the reference's `alternatives` starts with "Rejected:".
- A design that meets the scope with fewer components earns full marks; criteria must not reward extra components by themselves.

Write two prompts per level in Stages 1 to 3. The backend validates the file with the rest of the content.

## 5. Grading rubric (FR-05)

| Criterion  | Values      | Meaning                                                                                         |
| ---------- | ----------- | ----------------------------------------------------------------------------------------------- |
| Pattern    | 0 / 20 / 40 | 40 optimal approach shown; 20 slower working approach or pattern only named; 0 wrong or missing |
| Steps      | 0 / 15 / 30 | 30 complete and correct; 15 a key step missing or a bug; 0 missing or wrong                     |
| Complexity | 0 / 10 / 20 | 10 for correct time, 10 for correct space, for the approach chosen                              |
| Edge cases | 0 / 5 / 10  | 10 named and handled; 5 named vaguely; 0 none                                                   |

The grading prompt lives in `tools/grading-test/prompt.mjs` until it moves into the app.

## 6. Amount of content per level

About 3 Easy, 3 Medium, 2 Hard practice problems (levels 1–2 may skip Hard), 3 `test` problems, and 5 `hardTest` problems.

**This release (D-024):** only Easy and Medium practice problems and the 3 `test` problems per level are written. Hard and `hardTest` problems are listed as placeholders (`"status": "comingSoon"`, title only). The levels 1–3 test build therefore needs 3 lessons and about 27 problems (6 practice + 3 test per level).
