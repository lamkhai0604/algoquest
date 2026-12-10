# Design Patterns Elective — Curriculum, Sources and UX (DP-S0)

| Field         | Value                                                                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Decisions** | D-070, D-087, D-088, D-097, D-098                                                                                                                                                                                       |
| **Sources**   | Source ledger in section 2; curriculum plan DP v0.1 (workspace repository `lamkhai0604/ai-workspace`, folder `algoquest/Plan/`)                                                                                         |
| **Status**    | Built in Sprint 26 (PR #220) with the default scope; the open points in section 7 were settled by the PO accepting the defaults on 2026-12-09. Mockups: [design-patterns-elective](../design/design-patterns-elective/) |

## 1. Scope

An optional elective of nine levels (Levels 78 to 86, labelled `DP 1` to `DP 9`) that follows the Object-Oriented Programming track. It teaches eight classic patterns from the Gang of Four catalog that the OOP track does not cover, then how to choose between similar patterns and when to use none.

Factory Method, Strategy and Observer are taught in OOP 21 to OOP 23 (Levels 74 to 76) as introductions (OOP plan, finding 8) and are not repeated; the elective links to them. Iterator, Composite, Proxy and the other catalog patterns are out of this MVP.

| Level | Label | Pattern or topic              | Category   | Java anchor (for the lesson)                                                            |
| ----- | ----- | ----------------------------- | ---------- | --------------------------------------------------------------------------------------- |
| 78    | DP 1  | Builder                       | Creational | A builder for an object with many optional fields; `StringBuilder` as a related example |
| 79    | DP 2  | Singleton and its costs       | Creational | `Runtime.getRuntime()`; single-element enum; why tests suffer; dependency injection     |
| 80    | DP 3  | Adapter                       | Structural | `InputStreamReader` bridging bytes to characters; adapting a payment library            |
| 81    | DP 4  | Decorator                     | Structural | `BufferedReader` over `Reader`; collection wrappers; a notifier with channels           |
| 82    | DP 5  | Facade                        | Structural | A checkout facade over inventory, payment and shipping                                  |
| 83    | DP 6  | Command                       | Behavioral | `Runnable` as an operation object; an editor with undo                                  |
| 84    | DP 7  | State                         | Behavioral | An order with states; compared with Strategy                                            |
| 85    | DP 8  | Template Method               | Behavioral | `AbstractList` as a skeletal implementation; a report generator                         |
| 86    | DP 9  | Choosing a pattern (capstone) | All        | Decision guide, three look-alike groups, a refactoring exercise, when to use none       |

Each level uses the existing lesson format (Understand, Walkthrough, Learn, Check, Practice), the object-and-reference visual (T-758) and the quick check, and has no level-up test (D-092, D-096). Every Java sample is compiled and run on Java 21 before it is written, as in the OOP track.

## 2. Source ledger

Every source was opened on 2026-12-09. "Verified" means the statement was read on the page; "Informal" means the link between a JDK class and a pattern name is a common teaching analogy that the source does not make.

| #   | Source                                                                                                                                                                                                                | Used for                                                                                 | Result                                                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| S1  | Gamma, Helm, Johnson, Vlissides, _Design Patterns: Elements of Reusable Object-Oriented Software_, Addison-Wesley, 1994 (publisher pages, O'Reilly, Wikipedia)                                                        | The canonical catalog; categories; 23 patterns                                           | Verified: authors, publisher, 1994 first release, 23 patterns, ISBN 0-201-63361-2. The book text itself was not opened; pattern intents are checked against S2 and must pass the ChatGPT claim check.              |
| S2  | [Refactoring.Guru, pattern catalog](https://refactoring.guru/design-patterns/catalog) and the pages for Builder, Singleton, Adapter, Decorator, Facade, Command, State, Template Method                               | Intents, problems, pros and cons, State versus Strategy, Template Method versus Strategy | Verified. The catalog lists 22 patterns (5 creational, 7 structural, 10 behavioral) and does not cite the GoF book; the book has 23 (it also has Interpreter). The elective says "classic patterns", not "the 23". |
| S3  | [Java SE 21 API, `Runtime`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runtime.html)                                                                                                      | Singleton example                                                                        | Verified: one `Runtime` instance per application, obtained with `getRuntime()`, and an application cannot create its own.                                                                                          |
| S4  | [Java SE 21 API, `InputStreamReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html)                                                                                    | Adapter example                                                                          | Verified: it is a bridge from byte streams to character streams. Naming it an Adapter is Informal.                                                                                                                 |
| S5  | [Java SE 21 API, `BufferedReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedReader.html)                                                                                          | Decorator example                                                                        | Verified: wrap a `BufferedReader` around a `Reader` with costly reads. Naming it a Decorator is Informal.                                                                                                          |
| S6  | [The Java Tutorials, wrapper implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/wrapper.html)                                                                                       | Decorator example                                                                        | Verified: the tutorial itself calls the collection wrappers an example of the decorator pattern.                                                                                                                   |
| S7  | [Java SE 21 API, `AbstractList`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)                                                                                            | Template Method example                                                                  | Verified: a skeletal implementation; `get` and `size` are enough for an unmodifiable list. Naming it Template Method is Informal.                                                                                  |
| S8  | [Java SE 21 API, `Runnable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runnable.html)                                                                                                    | Command example                                                                          | Verified: an operation that returns no result, a functional interface with `run()`. The page does not mention threads, so the lesson does not attribute that to it. Command is Informal.                           |
| S9  | [Java SE 21 API, `StringBuilder`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)                                                                                          | Builder related example                                                                  | Verified: `append` and `insert` return the builder; not synchronized. It is not the GoF Builder; the lesson says so.                                                                                               |
| S10 | [Java SE 21 API, `Enum`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html)                                                                                                            | Enum singleton                                                                           | Verified in part: `clone()` is blocked to preserve the "singleton" status of constants, and the constructor cannot be called by programmers.                                                                       |
| S11 | J. Bloch, _Effective Java_, 3rd edition, Item 2 (builder), Item 3 (singleton with a private constructor or an enum), Item 5 (dependency injection)                                                                    | Builder, Singleton and dependency injection guidance                                     | Verified: the three item titles in the publisher's table of contents. The text of the items was not opened, so lessons cite the items by title only.                                                               |
| S12 | [Java SE 21 API, `List`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html) and [`Comparator`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html) | Factory and Strategy examples (OOP 21, OOP 22 cards)                                     | Verified on 2026-12-10: `List.of` and `List.copyOf` are called static factory methods; comparators can be passed to a sort method to control ordering. Neither page names a pattern, so both are Informal.         |

Corrections found while verifying, applied to the plan: the `Runnable` page does not tie it to threads; the enum tutorial page says nothing about singletons; and a list of JDK pattern examples found on a code blog was not used because it is not an authoritative source.

## 3. Lesson contract

Each level follows the OOP lesson template and adds a pattern card (section 5). A level must contain:

1. A problem written as code that hurts (duplicated code, a constructor with many parameters, a class explosion), shown before the pattern.
2. The pattern as the smallest change that removes the pain, with a class sketch and an object diagram.
3. A Java 21 sample that compiles and shows its real output.
4. The costs: what the pattern adds, and a short "do not use it when" section.
5. The look-alike patterns and the difference in one sentence each (DP 9 collects them).
6. A quick check of five questions that includes one "which pattern fits this code" item.

## 4. Delivery order

English content (Claude) → Java claim check and review (ChatGPT) → fixes → Vietnamese translation (ChatGPT) → code features. Content is delivered in three modules: DP 1 to DP 2, DP 3 to DP 5, DP 6 to DP 9. Source claims in section 2 marked Informal or "not opened" are the first items of the ChatGPT check.

## 5. Data model and code changes

- `content/levels.json`: entries 78 to 86 with `"track": "patterns"` and phase 6; the track has no level-up tests and no problems, like `oop` (D-093, D-096).
- `pattern-card.json` per level (new, optional for other tracks): `category` (`creational`, `structural`, `behavioral`), `intent`, `alsoKnownAs` (list), `useWhen` (list), `skipWhen` (list), `jdk` (optional object with `name` and `note`), `sources` (list of ledger ids), and `related` (list of `pattern` and `difference`). A Vietnamese version lives at `locales/vi/pattern-card.json` and must have the same keys, list lengths and `category`.
- The validator checks the shape, the ledger ids against a fixed list, and the translation equality of identifiers.
- Comparison tables are ordinary Markdown tables in the Learn step; no new data.
- Backend: `ContentLoader` reads `pattern-card.json`; a lesson response carries `patternCard` (or null); the catalog is built from the cards of the `oop` and `patterns` tracks.
- Frontend: `PatternCard` component, `PatternCatalogPage` at `/patterns`, elective section on the Learning Path with levels, i18n section `patterns`.

## 6. UX design

Mockups are in [docs/design/design-patterns-elective](../design/design-patterns-elective/); they use the application's dark theme tokens and are written in English; all strings are i18n keys and the light theme uses the same tokens.

1. **Learning Path** ([learning-path-mobile.png](../design/design-patterns-elective/learning-path-mobile.png)). The elective section replaces "Coming soon" once levels exist: a dashed card with the goal and a progress bar, then the levels grouped as Creational, Structural, Behavioral and "Putting it together". Rows have a number badge, title, one-line promise and a state: Done, Open or Locked. A note says that Factory Method, Strategy and Observer are in OOP 21 to OOP 23.
2. **Lesson, Understand step** ([pattern-card-mobile.png](../design/design-patterns-elective/pattern-card-mobile.png)). A pattern card sits above the intuition question: category chip, "also called", intent, use it when, skip it when, a Java example with its source name. The "skip it when" row is always visible so that the elective teaches restraint, not only technique.
3. **Lesson, Learn step** ([compare-desktop.png](../design/design-patterns-elective/compare-desktop.png)). A comparison table for look-alike patterns (Decorator, Adapter, Facade; State and Strategy; Template Method and Strategy) and a "when not to use a pattern" callout. The table scrolls horizontally on a phone with the first column fixed.
4. **Pattern catalog** ([catalog-desktop.png](../design/design-patterns-elective/catalog-desktop.png)). A grid of eleven cards (the three OOP patterns and the eight of the elective) with category filters, a state mark and the level label; opening a card shows its pattern card and links to its level. On a phone the grid is one column.
5. **Behavior and accessibility.** Locked rows explain the rule in text, not only an icon; state is never shown by color alone (text and icon accompany it); category chips pass the contrast checks of the dark and light tokens; the Learn-step table uses real `th` cells and a caption; keyboard order follows reading order; the pattern card is a landmark labelled with the pattern name.
6. **Unlock rule.** DP 1 opens when the OOP 24 quick check is done; each later level opens when the quick check of the previous level is done (D-093). The catalog is visible to everyone, with locked cards showing only the name and category.

## 7. Open points for the PO

| #   | Point                                  | Default in this plan                                                                  |
| --- | -------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | Scope: eight new patterns, nine levels | As in section 1; Iterator, Composite and Proxy are a later extension                  |
| 2   | Track name and numbering               | Track `patterns`, Levels 78 to 86, labels `DP 1` to `DP 9`                            |
| 3   | Entry rule                             | Opens after the OOP 24 quick check; the elective never gates another level            |
| 4   | XP                                     | The quick check rule of D-041; no level-up test                                       |
| 5   | A catalog page in the main navigation  | Reached from the elective section and from each pattern card, not added to the header |
