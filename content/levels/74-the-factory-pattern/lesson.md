# The Factory Pattern

## Learning objectives

- Explain what a design pattern is and what problem the factory addresses.
- Write a simple static factory that returns an interface type.
- Keep client code free of `new` for concrete classes.
- Handle an unknown request with a safe object and not with `null`.
- State the limit of a simple factory: the choice is still made in one place.

### Key terms

- **Design pattern.** A named, reusable solution to a common design problem. It is a shape to recognize, not code to copy.
- **Factory.** Code whose job is to create objects, so that other code does not choose the concrete class.
- **Simple factory.** A class with a static method such as `create(format)` that returns the right object. It is the form used in this lesson.
- **Product.** The object a factory returns, seen through an interface such as `Exporter`.
- **Client.** Code that asks the factory for a product and uses it through the interface.
- **Null object.** An object that does nothing harmful in place of `null`, such as `UnsupportedExporter`.
- **Creational pattern.** A pattern about how objects are created.
- **Factory Method.** A related pattern from the classic catalog in which a subclass decides which object to create. This lesson teaches the simpler static form.

## Problem hook

A task manager exports its tasks as CSV or as plain text. Code that needs an export writes `new CsvExporter()` or `new TextExporter()` in many places, together with an `if` that picks one from a string typed by the user. When a third format arrives, every one of those places needs an edit, and some are forgotten.

A factory puts the decision in one place. Clients ask for a format and receive something that can `export`; they never name the concrete class. This is the first of three patterns in this module, and each one is a response to a problem you already know from OOP 17 to OOP 20.

## Intuition

A coffee shop counter takes an order, "a flat white", and hands you a cup. You do not go to the machine and choose the beans; the counter decides how the drink is made. If the shop changes its machine, your order does not change.

The factory is the counter. The client says what it wants, and the factory decides which class makes it.

## When to use

- The concrete class to create depends on input (a format, a kind, a setting).
- The same `if` chain that chooses a class appears in more than one place.
- Clients should depend on an interface and not on concrete classes (OOP 18, DIP).
- You want one place to change when a new kind is added.

## Template code

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    final String title;
    final int priority;

    Task(String title, int priority) {
        this.title = title;
        this.priority = priority;
    }
}

interface Exporter {
    String export(List<Task> tasks);
}

class CsvExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder("title,priority");
        for (Task t : tasks) {
            out.append("\n").append(t.title).append(",").append(t.priority);
        }
        return out.toString();
    }
}

class TextExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append("- ").append(t.title).append(" (p").append(t.priority).append(")\n");
        }
        return out.toString().trim();
    }
}

class UnsupportedExporter implements Exporter {
    private final String format;

    UnsupportedExporter(String format) {
        this.format = format;
    }

    public String export(List<Task> tasks) {
        return "unsupported format: " + format;
    }
}

class ExporterFactory {
    static Exporter create(String format) {
        if (format.equals("csv")) {
            return new CsvExporter();
        }
        if (format.equals("text")) {
            return new TextExporter();
        }
        return new UnsupportedExporter(format);
    }
}

public class Main {
    public static void main(String[] args) {
        List<Task> tasks = new ArrayList<>();
        tasks.add(new Task("Write report", 2));
        tasks.add(new Task("Call Ann", 1));
        System.out.println(ExporterFactory.create("csv").export(tasks));
        System.out.println(ExporterFactory.create("text").export(tasks));
        System.out.println(ExporterFactory.create("xml").export(tasks));
    }
}
```

Output:

```text
title,priority
Write report,2
Call Ann,1
- Write report (p2)
- Call Ann (p1)
unsupported format: xml
```

`ExporterFactory.create` is the only code that names `CsvExporter`, `TextExporter` and `UnsupportedExporter`. The client in `main` holds an `Exporter` and calls `export`. For an unknown format such as `xml` the factory returns an `UnsupportedExporter` whose `export` reports the problem, so the client never receives `null`.

## Complexity

A factory call costs one method call and one `new`. The decision inside takes time proportional to the number of formats checked, which is small.

The pattern does not remove the `if` chain; it moves it to one place. Adding a format still means adding a class and one line in the factory, which is one edit instead of many. For a large or changing set of kinds, a registry (a map from name to creator) can replace the chain.

## Common mistakes

- Calling `new` for concrete classes all over the client code, so the factory is bypassed.
- Returning `null` for an unknown kind. (Passing a `null` format to `create` is itself an error in this version: `equals` on it throws.) The next call on it fails with a `NullPointerException`; a safe object or a clear result is better.
- Making the factory a dumping place for unrelated creation logic. It should only choose and create.
- Using a factory for a class that has one implementation and will never change. A plain `new` is clearer.
- Returning the concrete type instead of the interface, which brings the dependency back.

## Edge cases

- An empty task list: `CsvExporter` returns only the header line `title,priority`.
- Format names are case sensitive here: `"CSV"` would not match `"csv"` and gives the unsupported exporter.
- Two clients that ask for the same format each get their own exporter object.
- A factory can also read its choice from a setting, so the client does not even know the format.

## Worked example

**Problem.** Add a `json` format and show what changes.

1. Write `class JsonExporter implements Exporter`.
2. Add one line in `ExporterFactory.create`: `if (format.equals("json")) { return new JsonExporter(); }`.
3. No client changes: they ask for `"json"` and receive an `Exporter`.

Now trace the template: `create("csv")` returns a `CsvExporter`. It prints the header `title,priority` and one line per task: `Write report,2` and `Call Ann,1`. `create("text")` prints `- Write report (p2)` and `- Call Ann (p1)`. `create("xml")` returns an `UnsupportedExporter`, which prints `unsupported format: xml`.

**Answer.** The output is the six lines shown. A new format needs one new class and one factory line; clients are untouched.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does a factory solve for the client code?
2. Where does the `if` chain that chooses the class live after introducing the factory?
3. Why does the factory return the type `Exporter` and not `CsvExporter`?
4. Why return an `UnsupportedExporter` and not `null` for an unknown format?
5. What two edits add a `json` format?
6. When is a factory not worth adding?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Clients no longer name concrete classes or repeat the choice; they ask for a kind and use an interface (Hook; Key terms).
2. Inside the factory, in one place (Complexity).
3. So clients depend on the interface and can receive any exporter (Common mistakes; Template code).
4. The client can still call `export` safely, and the result says what went wrong; `null` would fail later with a `NullPointerException` (Common mistakes; Key terms).
5. A new class that implements `Exporter` and one line in the factory (Worked example).
6. When there is one implementation that will not change, or the choice is made in a single place already (Common mistakes).
