# Cohesion and Coupling

## Learning objectives

- Define cohesion and coupling and say which should be high and which low.
- Spot a class that does several unrelated jobs.
- Split a low-cohesion class into focused classes with the same behavior.
- Reduce coupling by depending on an interface instead of a concrete class.
- Check that a refactoring keeps the output unchanged.

### Key terms

- **Cohesion.** How closely the parts of one class belong together. High cohesion: one clear job.
- **Coupling.** How much one class depends on the details of other classes. Low coupling: few, small dependencies.
- **Responsibility.** A reason for the class to change. A class with three jobs has three reasons to change.
- **Dependency.** A class uses another class, so a change in the other may force a change here.
- **Concrete dependency.** Depending on a specific class, such as `ConsoleOutput`.
- **Abstract dependency.** Depending on an interface, such as `Output`, so any implementation fits.
- **Refactoring.** Changing the structure of code without changing what it does.
- **Behavior preserved.** The same inputs give the same outputs before and after a refactoring.

## Problem hook

A `Report` class adds up sales, formats the text and writes it to the console. It works. Then the team needs a file instead of the console, a different money format, and a new way to sum. Each request opens the same class, and every change risks the other two jobs.

Splitting the class so that each part has one job (high cohesion), and letting the report talk to an `Output` interface instead of the console class (low coupling), turns three risky edits into three small, separate ones.

## Intuition

A kitchen where one person cooks, serves and washes works for two guests and fails for twenty. A restaurant gives each job to a different role. Cohesion is "each role has one job".

Coupling is how tightly roles depend on each other. If the cook must know the exact name of the waiter to hand over a plate, replacing the waiter breaks the cook. If the cook puts plates on a counter that any waiter can use, the roles are loosely coupled.

## When to use

- A class changes for several unrelated reasons.
- A class is hard to name without "and" ("calculates and prints and saves").
- Changing one class forces edits in many others.
- You want to test one job without the others (OOP 20).

## Template code

The same report in two designs.

```java
class ReportBad {
    long[] salesCents = { 1200, 800, 500 };

    String run() {
        long total = 0;
        for (long s : salesCents) {
            total = total + s;
        }
        String text = "Total: " + total / 100 + "." + String.format(java.util.Locale.ROOT, "%02d", total % 100);
        System.out.println("saved: " + text);
        return text;
    }
}

class SalesTotal {
    long total(long[] salesCents) {
        long total = 0;
        for (long s : salesCents) {
            total = total + s;
        }
        return total;
    }
}

class MoneyFormat {
    String format(long cents) {
        return "Total: " + cents / 100 + "." + String.format(java.util.Locale.ROOT, "%02d", cents % 100);
    }
}

interface Output {
    void write(String text);
}

class ConsoleOutput implements Output {
    public void write(String text) {
        System.out.println("saved: " + text);
    }
}

class Report {
    private final SalesTotal calculator = new SalesTotal();
    private final MoneyFormat formatter = new MoneyFormat();
    private final Output output;

    Report(Output output) {
        this.output = output;
    }

    String run(long[] salesCents) {
        String text = formatter.format(calculator.total(salesCents));
        output.write(text);
        return text;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new ReportBad().run());
        System.out.println(new Report(new ConsoleOutput()).run(new long[] { 1200, 800, 500 }));
    }
}
```

Output:

```text
saved: Total: 25.00
Total: 25.00
saved: Total: 25.00
Total: 25.00
```

`ReportBad` adds, formats and writes in one method: three jobs, low cohesion. `Report` delegates each job to a focused class, and it receives an `Output`, so it does not know that the console is used. The output is exactly the same: 1200 + 800 + 500 = 2500 cents is `25.00`.

## Complexity

Splitting into classes adds a few objects and calls, which is negligible in time. The visible cost is more files and names to read.

The gain is in the cost of change: a new output format changes one small class, and the others are not touched. A practical measure is to ask, for a change request, how many classes must be edited. Low coupling and high cohesion keep that number small.

## Common mistakes

- Splitting into too many tiny classes with no clear job each. High cohesion means a clear job, not small size.
- Hiding coupling behind `static` helpers or global state. The dependency is still there.
- Depending on a concrete class when an interface would do, so replacing it forces edits everywhere.
- Refactoring without a way to check the output is unchanged.
- Mixing a refactoring with a behavior change in one step, which makes mistakes hard to find.

## Edge cases

- A class with one method can still have low cohesion if the method does three jobs.
- A very small class with a clear job (`MoneyFormat`) is good, not too small.
- Two classes can depend on each other (a cycle), which is a sign of poor structure.
- Depending on an interface that has only one implementation is still useful when tests need a fake (OOP 20).

## Worked example

**Problem.** Refactor `ReportBad` and prove the behavior is unchanged.

1. List the jobs inside `run()`: add the sales, format the text, write it. Three jobs.
2. Move the addition to `SalesTotal.total(...)`, the formatting to `MoneyFormat.format(...)`, and the writing behind the interface `Output`.
3. `Report.run` now only connects the three: `formatter.format(calculator.total(sales))`, then `output.write(text)`.
4. Run both versions with the same data. Both print `saved: Total: 25.00` and return `Total: 25.00`.

**Answer.** The output is identical, so behavior is preserved. A new output (a file) is now one new class implementing `Output`, with no change to `Report`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is cohesion, and should it be high or low?
2. What is coupling, and should it be high or low?
3. What are the three jobs inside `ReportBad.run()`?
4. How does the `Output` interface lower the coupling of `Report`?
5. How do you know that the refactoring did not change behavior?
6. Why is a class with many tiny unrelated methods not necessarily cohesive?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. How closely the parts of a class belong together; it should be high (Key terms).
2. How much a class depends on other classes' details; it should be low (Key terms).
3. Adding the sales, formatting the text and writing it (Worked example).
4. `Report` knows only the interface, so any output can be used without editing it (Template code).
5. Both versions print the same output for the same data (Worked example).
6. Size is not the goal. Cohesion is about all members serving one clear job (Common mistakes; Edge cases).
