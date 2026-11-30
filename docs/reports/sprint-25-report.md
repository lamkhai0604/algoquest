# Sprint 25 Report — Object-Oriented Programming Track

| Field   | Value                                                                                                                                                                                                                                           |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sprint  | Sprint 25 ([plan](../sprints/sprint-25.md))                                                                                                                                                                                                     |
| Dates   | 2026-11-29                                                                                                                                                                                                                                      |
| Goal    | Open the Object-Oriented Programming track with Module 1 (OOP 1 to OOP 7)                                                                                                                                                                       |
| Outcome | **Goal exceeded; scope widened by the PO.** All four modules (OOP 1 to OOP 24, Levels 54 to 77) were written in English and translated into Vietnamese in the same sprint. The object-state visual and the BankAccount simulation shipped after the content, in PR #206 and PR #207 |

## Increment

- **Track `oop` (D-096):** registered in the content validator and the level labels (`OOP 1` to `OOP 24`), phase 5, no level-up test, unlock by quick check (D-093). The Learning Path shows OOP as Phase 5 with the real levels; the home page no longer picks an OOP level as the level to continue.
- **24 lessons, Levels 54 to 77,** in the standard lesson format: lesson, walkthrough with predictions, intuition question, quick check and Check Your Understanding. Every Java sample was compiled and run with Java 21, and the lessons show the real output.
- **Milestones:** Bank Account (OOP 7), Game Character Simulator (OOP 14), Library Management (OOP 20) and the Extensible Task Manager capstone (OOP 24). The simulator is labeled as a plain Java program that follows the written rules.
- **Vietnamese** for all 96 locale files and new glossary entries in the group "Object-oriented programming".

## Results by task

| Task                         | Implemented                                                                       | Verified                                   | Merged                    |
| ---------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------- |
| T-757 Track registration     | Validator, labels, Learning Path section                                          | Frontend and backend tests, smoke          | PR #176                   |
| T-760 to T-766 OOP 1 to 7    | Module 1 English                                                                  | Java compiled and run; content check in CI | PR #176                   |
| T-771 OOP 8 to 14            | Module 2 English                                                                  | As above                                   | PR #179                   |
| T-773 OOP 15 to 20           | Module 3 English                                                                  | As above                                   | PR #183                   |
| T-775 OOP 21 to 24           | Module 4 English                                                                  | As above                                   | PR #184                   |
| T-769, T-772, T-774, T-776   | Vietnamese for Modules 1 to 4 by ChatGPT                                          | Parity checks and CI on their branches     | PR #177, #180, #186, #187 |
| Wording fixes                | Corrections from the translation notes, English and Vietnamese                    | CI                                         | PR #178, #182, #188       |
| T-758 Object-state visual | `visual.objects` with objects, fields, reference arrows and a highlighted changed field; content check limits; walkthroughs of Levels 55 and 59 converted | Frontend and backend tests, CI | PR #206 |
| T-777 Java semantics check | ChatGPT checked all 24 lessons with a verdict and an opened source for each Java claim | Review record in the workspace | n/a |
| T-781, T-782 Review fixes | Six major findings fixed in English, then synced into Vietnamese; minor UML multiplicity and capstone dependency wording fixed | CI | PR #192, #196, this closing change |
| T-759 BankAccount simulation | Panel under the OOP 5 walkthrough (Level 58): deposit, withdraw and reset in integer cents, history with rejected actions and reasons, labeled as a simulation | Unit tests of the state functions, component test, CI | PR #207 |
| T-767, T-768                 | Cancelled by PO decision: no separate fact check or review                        | n/a                                        | n/a                       |

## Verification evidence

| Check                                               | Result                                         |
| --------------------------------------------------- | ---------------------------------------------- |
| Backend (`verify`, content validator on all levels) | Green on every pull request                    |
| Frontend (lint, format, typecheck, tests)           | Green                                          |
| Smoke (Playwright)                                  | Green after the home page fix                  |
| Records check                                       | OK                                             |
| Java samples                                        | Compiled and run with Java 21 for every lesson |

## Risks accepted

- **Java claims were checked by one reviewer only.** The check was done by ChatGPT (T-777); UML conformance against the OMG specification PDF was not certified because the document could not be opened.

## Problems and fixes

| Problem                                                                                               | Fix                                                                             |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| The home page chose the first OOP level as the level to continue                                      | OOP is excluded like System Design when picking the level to continue           |
| An example used an unassigned local variable as a runtime error                                       | Changed to an assigned `null`; the unassigned case is stated as a compile error |
| Several claims were too broad (copying objects, `add` cost, interface scope, refactoring equivalence) | Reworded in English and Vietnamese                                              |

## Next

The Java semantics check of the OOP track was done by ChatGPT (T-777) and its findings were fixed (T-781, T-782), including the minor UML multiplicity and capstone dependency wording. Open: the design patterns elective.
