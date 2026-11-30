# UML Class Diagrams

## Learning objectives

- Read a class box: name, fields and methods, with `+` for public and `-` for private.
- Read relationship lines: association, aggregation, composition, inheritance and implementation.
- Read multiplicity such as `1` and `0..*`.
- Turn a small diagram into Java classes and fields.
- Turn small Java code into a diagram and check that both say the same thing.

### Key terms

- **UML.** The Unified Modeling Language: a standard set of diagram notations. This course uses only the class diagram.
- **Class diagram.** A picture of classes and the relationships between them. It shows structure, not what happens step by step.
- **Class box.** A box with the class name, its fields and its methods.
- **Visibility marker.** `+` for public (or package-visible in this course's samples) and `-` for private.
- **Multiplicity.** The number of objects on a side of a relationship: `1`, `0..1`, `0..*`.
- **Relationship line.** A line between two boxes whose ending shows the kind of relationship.
- **Text diagram.** A diagram written in plain text, as tools such as Mermaid and PlantUML accept. This course writes diagrams in a similar plain form.
- **Abstraction level.** How much detail a diagram shows. A diagram for a design talk lists key members only.

## Problem hook

A team of four will build a library system. Before anyone writes code, they must agree on the classes and how they connect. Describing this in sentences gives four different pictures in four heads; code is too detailed to compare quickly.

A class diagram is the shared sketch: a few boxes and lines that everybody can read in a minute. The skill is not drawing pretty pictures but reading and writing a small, correct one, and checking it against the code.

## Intuition

A subway map does not show every street. It shows stations (boxes) and lines between them, with just enough detail to plan a trip. If the map shows every pipe and wire, nobody can read it.

A class diagram is a subway map of your code: classes and connections, with the members that matter for the discussion.

## When to use

- You must explain the structure of a design to teammates or an interviewer.
- You want to check a design before writing code: does every box have a clear job?
- You must read the structure of unfamiliar code quickly.
- You need to document the relationships (who owns whom) that code alone hides.

## Template code

A small library system, first as a text diagram, then as code.

```text
class Library
  - books: List<Book>
  + addBook(book: Book): void
  + lend(title: String, member: Member): boolean

class Book
  - title: String
  - onLoan: boolean
  + getTitle(): String
  + isOnLoan(): boolean
  + setOnLoan(onLoan: boolean): void

class Member
  - name: String
  - borrowed: List<Book>
  + add(book: Book): void
  + borrowedCount(): int

Library "1" o-- "0..*" Book      (aggregation)
Member  "0..1" --> "0..*" Book    (association: borrowed)
```

The matching Java:

```java
import java.util.ArrayList;
import java.util.List;

class Book {
    private final String title;
    private boolean onLoan;

    Book(String title) {
        this.title = title;
    }

    String getTitle() {
        return title;
    }

    boolean isOnLoan() {
        return onLoan;
    }

    void setOnLoan(boolean onLoan) {
        this.onLoan = onLoan;
    }
}

class Member {
    private final String name;
    private final List<Book> borrowed = new ArrayList<>();

    Member(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }

    void add(Book book) {
        borrowed.add(book);
    }

    int borrowedCount() {
        return borrowed.size();
    }
}

class Library {
    private final List<Book> books = new ArrayList<>();

    void addBook(Book book) {
        books.add(book);
    }

    boolean lend(String title, Member member) {
        for (Book book : books) {
            if (book.getTitle().equals(title) && !book.isOnLoan()) {
                book.setOnLoan(true);
                member.add(book);
                return true;
            }
        }
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Library library = new Library();
        library.addBook(new Book("Dune"));
        Member ann = new Member("Ann");
        System.out.println(library.lend("Dune", ann));
        System.out.println(library.lend("Dune", ann));
        System.out.println(library.lend("Emma", ann));
        System.out.println(ann.borrowedCount());
    }
}
```

Output:

```text
true
false
false
1
```

`-` marks a private field, `+` a method others may call. `o--` is aggregation and `-->` is a plain association; the numbers are multiplicities. The code agrees with the diagram: `Library` holds a list of `Book`, and `Member` holds a list of the books borrowed. The `0..1` on the `Member` side says a `Book` is on loan to at most one member (the `onLoan` flag enforces it) or to none. The `1` on the `Library` side is a simplification of this sample: every book belongs to the one library that stores it.

## Complexity

A diagram has no run-time cost. The cost is upkeep: a diagram that no longer matches the code is worse than none. Keep diagrams small (a handful of classes), and update them in the same change as the code.

A useful size check: if a diagram needs more than about seven boxes to make its point, split it into several diagrams by topic.

## Common mistakes

- Drawing every field and method. The diagram becomes as long as the code and nobody reads it.
- Using the wrong line: an arrow of inheritance for a has-a relationship, or aggregation for composition.
- Leaving out the multiplicity, so the reader cannot tell one from many.
- Letting the diagram drift from the code after changes.
- Treating the diagram as the product. It is a tool to agree on the structure; the program is the product.

## Edge cases

- Interfaces appear as boxes marked `<<interface>>`, with a dashed line to the classes that implement them.
- Abstract classes are written with the name in italics or marked `<<abstract>>`.
- Static members are underlined in full UML; this course marks them with `static`.
- Getters and setters are usually left out of a design diagram.

## Worked example

**Problem.** Check that the diagram and the code agree, then trace the program.

1. `Library` has `books: List<Book>`: the diagram shows `Library "1" o-- "0..*" Book`. Match.
2. `Member` has `borrowed: List<Book>`: the diagram shows `Member "0..1" --> "0..*" Book`. Match: a book is on loan to at most one member, and an unborrowed book has none.
3. `lend` is `+`, so other classes may call it (the sample code leaves it package-visible, which `+` also covers here); `books` is `-`, so only `Library` uses it.
4. In `main`: the first `lend("Dune", ann)` finds the book and it is free: `true`. The second finds it on loan: `false`. `lend("Emma", ann)` finds no such book: `false`.
5. `ann` borrowed one book, so `borrowedCount()` is `1`.

**Answer.** `true`, `false`, `false`, `1`. Each box and line has a counterpart in the code.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What do `+` and `-` in front of a member mean?
2. What does `"1" o-- "0..*"` say about a library and its books?
3. How is aggregation drawn differently from a plain association in this course's text form?
4. How would the diagram change if `Library` created its own `Book` objects and no one else held them?
5. Why should a design diagram leave out most getters and setters?
6. What is the danger of a diagram that is not updated with the code?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. `+` is a member others may use; `-` is private to the class (Key terms).
2. One library has zero or more books, and the library aggregates them (Template code; Worked example).
3. Aggregation uses `o--` and a plain association uses `-->` (Template code).
4. It would become composition: the library owns the books (OOP 15; Worked example).
5. They add noise and hide the structure that the diagram is meant to show (Common mistakes; Edge cases).
6. It misleads readers and is worse than no diagram (Complexity).
