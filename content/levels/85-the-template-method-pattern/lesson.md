# The Template Method Pattern

## Learning objectives

- State the problem Template Method solves: several classes repeat the same sequence of steps and differ in a few of them.
- Write a base class with a `final` method that fixes the order of steps, abstract steps and optional hooks.
- Add a subclass that only fills in the steps.
- Tell Template Method from Strategy: inheritance against composition.

### Key terms

- **Template method.** A method in a base class that calls a fixed sequence of steps, some of which subclasses provide.
- **Abstract step.** A step the base class declares but does not implement, here `header` and `line`.
- **Hook.** A step with a default (often empty) body that a subclass may override, here `footer` and `showTotal`.
- **Final method.** A method that subclasses cannot override. It keeps the sequence fixed.
- **Inversion of control.** The base class calls the subclass, not the other way round.
- **Behavioral pattern.** A pattern about how objects share work and communicate.

## Problem hook

A program creates a text report and a CSV report. Both do the same thing: write a header, write a line for each value, maybe write a total and a footer. If each report class repeats the loop, a fix to the loop or a new rule (always write the total) must be copied into every class.

Template Method puts the sequence in one place. The base class owns `generate`, which calls `header`, `line` for each value, an optional total and `footer`. A subclass fills in only what is different.

## Intuition

A recipe card for baking: preheat, mix, bake, cool. Every cake follows these four steps in this order. A chocolate cake and a lemon cake differ only in the "mix" step.

The card is the template method. Each cake type fills in its own mixing.

## When to use

- Several classes share the same sequence of steps and differ in a few of them.
- The order of steps must not be changed by subclasses.
- You want a place where shared code lives once and subclasses add only what is different.

Do not use it when:

- The algorithm must be swapped on the same object, independently of everything else: a strategy (composition) fits better. (Picking one existing subclass at run time is still possible with Template Method.)
- The class hierarchy would become deep only to vary one small step.
- Subclasses need to change the order of the steps themselves.
- There is only one implementation and no sign of more.

| | Template Method | Strategy |
|---|---|---|
| Mechanism | Inheritance: subclasses fill in steps | Composition: an object is passed in |
| What varies | A few steps inside one fixed sequence | The whole algorithm |
| When chosen | Steps are fixed per subclass; a subclass can still be picked at run time | The strategy can be swapped on the same object at run time |
| Control | The base class calls the subclass | The context calls the strategy |

## Template code

```java
import java.util.List;

abstract class Report {
    final String generate(List<Integer> values) {
        StringBuilder out = new StringBuilder(header());
        for (int v : values) {
            out.append(line(v));
        }
        if (showTotal()) {
            int total = 0;
            for (int v : values) {
                total += v;
            }
            out.append(line(total));
        }
        return out.append(footer()).toString();
    }

    abstract String header();

    abstract String line(int value);

    String footer() {
        return "";
    }

    boolean showTotal() {
        return false;
    }
}

class TextReport extends Report {
    String header() {
        return "Sales\n";
    }

    String line(int value) {
        return "- " + value + "\n";
    }
}

class CsvReport extends Report {
    String header() {
        return "value\n";
    }

    String line(int value) {
        return value + "\n";
    }

    String footer() {
        return "end";
    }

    boolean showTotal() {
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Integer> values = List.of(5, 7);
        System.out.println(new TextReport().generate(values));
        System.out.println(new CsvReport().generate(values));
    }
}
```

Output:

```text
Sales
- 5
- 7

value
5
7
12
end
```

`Report.generate` is `final`: subclasses cannot change its order. It writes the header, writes a `line` for each value, adds a total line when `showTotal()` says so, and appends the `footer`. `header` and `line` are abstract, so every subclass must supply them. `footer` and `showTotal` are hooks with defaults (an empty footer, no total). `TextReport` supplies the two required steps. `CsvReport` also overrides both hooks to add a total line and an `end` footer.

## Complexity

`generate` makes one pass over the values to write lines, and a second pass to add them when a total is requested, so it is proportional to the number of values. Calling an overridden step is one virtual method call.

The cost is design: the base class and its subclasses are tied together. A change to the template can break every subclass, and a deep hierarchy is hard to follow.

## Common mistakes

- Letting subclasses override the template method itself. Mark it `final` so the order stays fixed.
- Making every step abstract, so each subclass has to write many methods that are almost always the same. Use hooks with defaults.
- Calling an overridable step from a constructor, where the subclass is not ready yet.
- Using inheritance to vary something that must be swapped on an existing object. A strategy fits better there.
- Putting too many steps in the template, so subclasses cannot follow the sequence.

## Edge cases

- An empty list of values: `TextReport` prints only the header; `CsvReport` prints the header, a total line `0` and the footer.
- A hook such as `footer` has a default empty string, so `TextReport` needs no code for it.
- The total for `5` and `7` is `12`, written by the same `line` method as other values.
- A new report type is one new subclass; `generate` is unchanged.

## Worked example

**Problem.** Trace `new CsvReport().generate(List.of(5, 7))`.

1. `header()` returns `value` and a newline.
2. For `5`, `line(5)` returns `5` and a newline. For `7`, the same for `7`.
3. `showTotal()` is `true` for `CsvReport`, so the total `12` is added with `line(12)`.
4. `footer()` returns `end`.

The text report uses the default `showTotal()` (false) and the default empty `footer`, so it writes only the header and two lines: `Sales`, `- 5`, `- 7`. That text already ends with a newline, and `println` adds another, so a blank line follows.

**Answer.** The text report prints three lines and then a blank line; the CSV report prints `value`, `5`, `7`, `12` and `end`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does Template Method solve?
2. Why is `generate` `final`?
3. What is the difference between an abstract step and a hook?
4. Which step in `CsvReport` adds the total?
5. How is Template Method different from Strategy?
6. When is Template Method not a good fit?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Several classes repeat the same sequence and differ in a few steps (Problem hook).
2. So subclasses cannot change the order of the steps (Key terms; Template code).
3. A subclass must implement an abstract step; a hook has a default the subclass may override (Key terms).
4. The `showTotal` hook returns `true`, so `generate` adds the total line (Template code).
5. Template Method uses inheritance and fixes the sequence; Strategy passes in an object and swaps the whole algorithm (When to use).
6. When the step must be swapped on an existing object or the hierarchy would become deep for one small step (When to use).
