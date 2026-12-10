# Sprint 26 Report — Design Patterns Elective

| Field   | Value                                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sprint  | Sprint 26                                                                                                                                                                                               |
| Dates   | 2026-12-09 to 2026-12-10                                                                                                                                                                                |
| Goal    | Build the design patterns elective from the approved plan, in English and Vietnamese, with pattern cards and a catalog                                                                                  |
| Outcome | **Goal met in one change (PR #220).** Nine levels (Levels 78 to 86, DP 1 to DP 9), eleven pattern cards, the `patterns` track in the backend and the elective section, card and catalog in the frontend |

## Increment

- **Nine lessons:** Builder, Singleton and its costs, Adapter, Decorator, Facade, Command, State, Template Method, and a capstone on choosing a pattern. Each follows the standard lesson format and starts from a problem. Each lesson says when not to use the pattern, and the Decorator, Adapter, Facade, State, Template Method and capstone lessons compare look-alike patterns in a table.
- **Java samples:** every sample was compiled and run on Java 21, and each lesson shows the real output. The Decorator sample was changed during the sprint because the first pair of decorators gave the same text in either order.
- **Pattern cards** for Levels 74 to 76 and 78 to 85: intent, use when, skip when, a JDK example marked as informal unless the Java documentation names the idea, source ids and look-alike patterns. Facade, State and Observer claim no JDK class because no checked source supports one.
- **Backend:** `PatternCard` model, loader and validator rules (including translation parity), `GET /api/v1/pattern-cards`, `patternCard` on the lesson response, track `patterns` and the cross-track unlock (DP 1 opens after the quick check of the last OOP level).
- **Frontend:** `DP n` labels, the elective section with levels on the Learning Path, the `PatternCard` component on the Understand step and a catalog page at `/pattern-catalog` with category filters.
- **Vietnamese** for all nine lessons and eleven cards, written together with the English text.

## Results by task

| Task                                 | Implemented                                                    | Verified                                 | Merged  |
| ------------------------------------ | -------------------------------------------------------------- | ---------------------------------------- | ------- |
| T-787 to T-789 Content, DP 1 to DP 9 | Lessons, walkthroughs, intuition and quick checks in EN and VI | Java compiled and run; content check, CI | PR #220 |
| T-792 Pattern card model and checks  | Model, loader, validator, API, `patterns` track, unlock rule   | Backend tests, CI                        | PR #220 |
| T-793 Card and elective section      | `PatternCard`, `DP n` labels, elective levels                  | Frontend tests, CI                       | PR #220 |
| T-794 Catalog page                   | Page with category filters and links to levels                 | Frontend tests, CI                       | PR #220 |
| T-790 Claim check                    | Open: ChatGPT checks the source ledger and each lesson         | n/a                                      | n/a     |
| T-791 Vietnamese language review     | Open: ChatGPT reviews the Vietnamese text                      | n/a                                      | n/a     |

## Verification evidence

| Check                                              | Result                                                     |
| -------------------------------------------------- | ---------------------------------------------------------- |
| Java samples (Java 21, `javac` and `java`)         | All nine compile and print the output shown in the lessons |
| Content parity script (headings, lines, EN and VI) | No problems on Levels 74 to 86                             |
| Records check                                      | OK                                                         |
| Backend, frontend, smoke                           | See the pull request checks                                |

## Risks and follow-ups

- The Vietnamese text has not had a language review yet (T-791). English remains authoritative for answers.
- JDK links are analogies unless the Java documentation names the idea; the claim check (T-790) should confirm each wording.
- The Singleton lesson does not cover thread-safe lazy initialization, by design for a beginner lesson; it says so in its common mistakes.
