# The Adapter Pattern

## Learning objectives

- State the problem an adapter solves: two pieces of code that do the same job but have different method shapes.
- Write an adapter that implements the interface your code expects and calls the existing class inside.
- Keep the old class and the client unchanged.
- Tell an adapter from a decorator and a facade using the question each one answers.

### Key terms

- **Adapter.** A class that implements the interface a client expects and translates each call to another class with a different interface.
- **Target interface.** The interface the client code uses, here `Logger`.
- **Adaptee.** The existing class that does the work but has the wrong shape, here `LegacyPrinter`.
- **Client.** Code that uses the target interface, here `Service`.
- **Wrapping.** Holding another object in a field and forwarding calls to it.
- **Structural pattern.** A pattern about how classes and objects are put together.

## Problem hook

A service writes messages with `logger.log("warn", "disk almost full")`. The company already owns a `LegacyPrinter` that prints text with `printLine(String)`. It works, but it has no level and a different method name, and you are not allowed to change it because other programs use it.

You could edit the service to call `printLine` directly, but then the service is tied to the old class. An adapter is a small class that looks like a `Logger` to the service and calls `printLine` inside. Neither side changes.

## Intuition

A travel plug adapter does not change your laptop charger or the wall socket. It sits between them and makes two different shapes fit.

The code adapter does the same: `PrinterLogger` has the `Logger` shape on one side and holds a `LegacyPrinter` on the other.

## When to use

- A class does what you need, but its methods do not match the interface your code uses.
- You cannot or should not change the existing class (a library, a legacy module, code owned by another team).
- You want the client to depend on your own interface so the old class can be replaced later.

Do not use it when:

- You own both classes and can make them match: rename the method instead.
- The old class already implements the interface: there is nothing to adapt.
- You need to add behavior (logging, caching) to a class with the same interface: that is a decorator.
- You want one easy entry point to many classes: that is a facade.

| Pattern | Question it answers | Interface compared to the wrapped object |
|---|---|---|
| Adapter | How do I make this fit the interface I expect? | Different: it converts |
| Decorator | How do I add behavior to this object? | Same |
| Facade | How do I give a simple entry to a group of classes? | New and simpler |

## Template code

```java
interface Logger {
    void log(String level, String message);
}

class LegacyPrinter {
    void printLine(String text) {
        System.out.println(text);
    }
}

class PrinterLogger implements Logger {
    private final LegacyPrinter printer;

    PrinterLogger(LegacyPrinter printer) {
        this.printer = printer;
    }

    public void log(String level, String message) {
        printer.printLine("[" + level.toUpperCase(java.util.Locale.ROOT) + "] " + message);
    }
}

class Service {
    private final Logger logger;

    Service(Logger logger) {
        this.logger = logger;
    }

    void run() {
        logger.log("info", "service started");
        logger.log("warn", "disk almost full");
    }
}

public class Main {
    public static void main(String[] args) {
        Logger logger = new PrinterLogger(new LegacyPrinter());
        new Service(logger).run();
    }
}
```

Output:

```text
[INFO] service started
[WARN] disk almost full
```

`Service` knows only the `Logger` interface. `PrinterLogger` implements `Logger` and holds a `LegacyPrinter`. When `log("info", "service started")` is called, it builds the text `[INFO] service started` by upper-casing the level and calls `printLine`. Passing `Locale.ROOT` keeps the tag the same on every machine: with the default locale, a Turkish system would turn `info` into `İNFO`. `LegacyPrinter` is untouched and `Service` is untouched; only `main` knows both pieces and connects them.

## Complexity

An adapter adds one extra method call and a small conversion per call. The cost is almost nothing at run time. The cost is one more class to keep, and you must keep it in step with the old class if that class changes.

If the conversion becomes large or loses information (for example, the old class has no concept of a level), the adapter has to choose what to do, and that choice should be written down.

## Common mistakes

- Changing the old class instead of adapting it, which breaks the other programs that use it.
- Letting the client create the adaptee itself, so the dependency comes back.
- Putting business rules into the adapter. Its job is translation only.
- Calling something an adapter when it adds behavior to the same interface. That is a decorator.
- Hiding information loss: if the old class cannot express a level, say what the adapter does with it.

## Edge cases

- The level `"warn"` is turned into `WARN` by `toUpperCase(java.util.Locale.ROOT)`; an unknown level such as `"verbose"` would simply print as `[VERBOSE]`.
- A `null` message would print `[INFO] null`, because string joining writes `null`; the adapter does not check it. A `null` level throws a `NullPointerException` before anything is printed.
- The old class could be swapped later: only `PrinterLogger` changes.
- An adapter can also work in the other direction, adapting your interface to the old class, but this lesson shows the common direction.

## Worked example

**Problem.** Trace `new Service(logger).run()`.

1. `main` creates a `LegacyPrinter`, wraps it in a `PrinterLogger`, and gives it to `Service` as a `Logger`.
2. `run` calls `logger.log("info", "service started")`. The adapter builds `[INFO] service started` and calls `printer.printLine`, which prints it.
3. `run` calls `logger.log("warn", "disk almost full")`. The adapter builds `[WARN] disk almost full` and prints it.

**Answer.** The two lines `[INFO] service started` and `[WARN] disk almost full`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does an adapter solve?
2. Which class implements the interface the client expects?
3. Why not edit `LegacyPrinter` or `Service`?
4. What is the adapter's only job?
5. How is an adapter different from a decorator?
6. When is an adapter not needed?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Two classes do the same job but have different method shapes (Problem hook).
2. The adapter, `PrinterLogger` (Template code).
3. Other programs use the old class, and the service should depend on its own interface (Problem hook; When to use).
4. To translate calls from one interface to another (Key terms; Common mistakes).
5. A decorator keeps the same interface and adds behavior; an adapter changes the interface (When to use).
6. When you can simply change one of the classes, or when the interfaces already match (When to use).
