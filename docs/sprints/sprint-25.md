# Sprint 25 — Object-Oriented Programming, Module 1

| Field        | Value                                                                                                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status       | **Approved by the PO on 2026-11-29 (D-096).** In planning; no task started                                                                                                                                                                                                           |
| Goal         | The Object-Oriented Programming track opens with Module 1 (OOP 1 to OOP 7, Levels 54 to 60): seven lessons in the existing lesson format, a drawing of objects and references, a deterministic BankAccount simulation and the Bank Account milestone, in English and then Vietnamese |
| Duration     | About 2 weeks from approval; content and code run in parallel                                                                                                                                                                                                                        |
| Tasks        | T-757 to T-770 ([BACKLOG.md](../BACKLOG.md))                                                                                                                                                                                                                                         |
| Requirements | FR-03, FR-04, FR-05; decisions D-087, D-088, D-089, D-093, D-094, D-096                                                                                                                                                                                                              |
| Plan         | [Learning track design for OOP](../plans/oop-track.md)                                                                                                                                                                                                                               |

## Increment at the end of the sprint

- A new track `oop` with Levels 54 to 60, shown as `OOP 1` to `OOP 7`, in the Learning Path in place of the "Coming soon" section. Level 54 is open; each next level opens when the quick check of the previous level is complete (D-093).
- Each level has the lesson format of the System Design levels (lesson, walkthrough with predictions, intuition question, quick check, Check Your Understanding). OOP levels have no level-up test and no coding problems.
- Walkthroughs can draw objects: boxes with their fields, reference variables and arrows (T-758), used from OOP 2 on.
- A BankAccount simulation with deposit, withdraw and reset, an action history and rejected actions with a reason, clearly labeled as a simulation of a Java object, not a Java run (T-759).
- Milestone M1, Bank Account: requirements, worked scenarios, written test-case design and a rubric, at the end of OOP 7.
- Vietnamese for every OOP UI string and for all Module 1 lesson content.

## Task plan

| Order   | Task                                     | Scope                                                                                                                                                     | Acceptance criteria                                                                                                                                     | Verification                                                              |
| ------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1       | T-757 Track registration                 | `oop` track in `levels.json`, label `OOP n`, Learning Path section, unlock by quick check, content validator rules for a track without problems and tests | Existing tracks unchanged; a level of the `oop` track without problems passes the content check; the "Coming soon" section is replaced                  | Backend and frontend tests; screenshots                                   |
| 2       | T-758 Object-state visual                | `visual.objects` in walkthroughs: up to 4 objects with up to 5 fields each, up to 4 reference variables, arrows, highlight of the changed field           | Existing walkthroughs unchanged; limits checked by the content validator; SVG scales to a phone                                                         | Tests; screenshots on desktop and phone                                   |
| 3       | T-759 BankAccount simulation             | Pure state functions and a panel; amounts in integer cents; history with `ACCEPTED` and `REJECTED` and a reason                                           | Every verification case of plan section 6 is a test; the panel says it simulates an object and does not run Java; keyboard use and screen reader labels | Unit tests; component test; screenshots                                   |
| 4 to 10 | T-760 to T-766 OOP 1 to OOP 7 in English | One level per task, in the order of the syllabus; T-766 includes Milestone M1                                                                             | Same content shape as the System Design levels; every Java sample compiles with the project's Java and prints the output the lesson shows               | Content check; javac and java run of each sample; walkthrough replay test |
| 11      | T-767 Java semantics fact check          | Gemini checks the claims of Module 1 against the Java Language Specification and the Java 21 API                                                          | A verdict and an opened source for every claim                                                                                                          | Record in the workspace                                                   |
| 12      | T-768 Content review                     | ChatGPT reviews OOP 1 to OOP 7 against the content guide, one pass for the module                                                                         | Findings recorded; fixes by Claude (one fix task)                                                                                                       | Review record                                                             |
| 13      | T-769 Vietnamese translation             | ChatGPT translates Module 1 after the review fixes, one branch for the module                                                                             | Numbers, code and visual data unchanged; UI strings paired in `en.json` and `vi.json`                                                                   | CI; parity checks                                                         |
| 14      | T-770 Sprint report                      | `docs/reports/sprint-25-report.md`                                                                                                                        | Implemented, verified, reviewed, merged listed separately                                                                                               | Records check                                                             |

Order of work: T-757 first (it makes the levels reachable), then T-758 and T-759 while the lessons are written (T-760 to T-766 need only the content shape). ChatGPT starts the review (T-768) when the first four lessons are merged and the translation (T-769) when the review fixes are merged.

Out of scope: Modules 2 to 4 (OOP 8 to OOP 24, planned as Sprints 26 to 28), Java execution of learner code, a placement diagnostic, UML editing, mastery thresholds, and the design patterns elective (T-598).

## Risks

| Risk                                                                 | Handling                                                                                                              |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Java semantics are shown wrongly (aliasing, pass by value, `static`) | Every sample is compiled and run with `javac` and `java`; Gemini checks the claims against the language specification |
| The simulation is read as a Java run                                 | The panel and lesson text say it simulates one object; no learner code is executed                                    |
| A second assessment system duplicates the quick check                | OOP levels reuse the quick check, walkthrough predictions and Check Your Understanding                                |
| Track changes break the algorithm or System Design flows             | T-757 tests assert unchanged unlock and label behavior for both existing tracks                                       |
| Translation waits on content                                         | Translation is per module after review; code tasks do not wait for it                                                 |

## Work for the PO

- Merge the `dev` to `main` pull request when the sprint is accepted.
- Confirm that OOP XP follows the existing quick check rule (5 XP once per level, D-041); the plan treated this as open.
