# Capstone: Choosing a Pattern

## Learning objectives

- Start from the problem and not from a pattern name.
- Use a short list of questions to choose between the patterns of this elective, or to choose none.
- Separate look-alike pairs: Adapter, Decorator and Facade; State and Strategy; Template Method and Strategy.
- Combine two patterns, a builder and a decorator, in one small program.

### Key terms

- **Problem first.** Naming the pain (repeated `if` chains, many constructor parameters, an incompatible class) before naming a pattern.
- **Pattern name as vocabulary.** A short word two developers share, such as "decorator", so they do not explain the structure each time.
- **Over-engineering.** Adding structure that the problem does not need. Unused flexibility has a cost in code and in reading time.
- **Combining patterns.** Using two or more patterns in one design, each for its own problem.
- **Rule of three.** A heuristic, not a rule of Java or of the pattern catalog: wait until a problem has appeared two or three times before adding the abstraction.
- **Look-alike patterns.** Patterns with similar class diagrams but different purposes.

## Problem hook

You now know eight patterns, and the danger is a new one: seeing a pattern everywhere. A team that adds a factory, a builder and three decorators to a 40-line program has made it harder to read and no safer.

This lesson reverses the order. You start with the problem in front of you, ask a few questions, and often the right answer is a plain method or class. When a pattern does fit, you can name it and say why.

## Intuition

A mechanic with a full toolbox does not pick a tool by looking at the box. She looks at the bolt. Sometimes the right tool is her hand.

The patterns are the toolbox. The problem is the bolt.

## When to use

- Ask these questions in order. The first clear match is a candidate, not a command.
- **Is the pain about creating objects?** Many optional values: Builder (DP 1). The class to create depends on input: Factory (OOP 21). Exactly one instance is a rule: Singleton (DP 2), with care.
- **Is the pain a class with the wrong shape?** Different method names or types: Adapter (DP 3). Many calls to several classes repeated everywhere: Facade (DP 5). Optional behavior to add or combine on the same interface: Decorator (DP 4).
- **Is the pain about behavior?** An action to store, queue or undo: Command (DP 6). Behavior depends on a state with rules: State (DP 7). The same steps with a few differences: Template Method (DP 8). Choose one of several ways to do a job: Strategy (OOP 22). Notify many listeners: Observer (OOP 23).

Do not use it when:

- The problem is small and a plain method or class solves it: write that.
- The only reason is that the pattern is in a book or on a job list.
- You cannot say in one sentence what pain the pattern removes.
- The change you fear has not happened and nothing suggests it will.

| If you see this... | Look at | Do not confuse with |
|---|---|---|
| A class has the wrong method names | Adapter | Decorator (same interface, adds behavior) |
| Many callers repeat the same calls to several classes | Facade | Adapter (converts one class) |
| Optional layers on one interface | Decorator | Subclass for each combination |
| Behavior changes with the object's state | State | Strategy (caller picks) |
| Same steps, a few differ | Template Method | Strategy (swap the whole algorithm) |
| Undo or a queue of actions | Command | Strategy (one way to do a job) |

## Template code

```java
class Alert {
    private final String text;
    private final String level;

    private Alert(Builder b) {
        this.text = b.text;
        this.level = b.level;
    }

    String text() {
        return text;
    }

    String level() {
        return level;
    }

    static class Builder {
        private String text;
        private String level = "info";

        Builder text(String text) {
            this.text = text;
            return this;
        }

        Builder level(String level) {
            this.level = level;
            return this;
        }

        Alert build() {
            if (text == null) {
                throw new IllegalStateException("text is required");
            }
            return new Alert(this);
        }
    }
}

interface Sender {
    String send(Alert alert);
}

class ConsoleSender implements Sender {
    public String send(Alert alert) {
        return alert.level() + ": " + alert.text();
    }
}

class TimestampSender implements Sender {
    private final Sender inner;

    TimestampSender(Sender inner) {
        this.inner = inner;
    }

    public String send(Alert alert) {
        return "12:00 " + inner.send(alert);
    }
}

public class Main {
    public static void main(String[] args) {
        Alert alert = new Alert.Builder().text("disk full").level("warn").build();
        Sender plain = new ConsoleSender();
        Sender stamped = new TimestampSender(plain);
        System.out.println(plain.send(alert));
        System.out.println(stamped.send(alert));
    }
}
```

Output:

```text
warn: disk full
12:00 warn: disk full
```

The program combines two patterns for two different problems. `Alert.Builder` solves the problem of creating an alert with an optional level and a required text; `build()` checks the text. `Sender` is an interface, `ConsoleSender` is the plain sender, and `TimestampSender` is a decorator that adds `12:00 ` in front of whatever the wrapped sender returns. The builder says how to make the alert; the decorator says how to send it. They do not know each other.

## Complexity

Each pattern adds classes and indirection, so in this example the cost of combining them is roughly their two costs added together, because each solves a separate problem. Two small patterns are fine when each removes a real problem. The cost shows up as reading time: a new developer must follow more files to understand one action.

A useful check: can you explain the structure in one sentence for each class? If not, the design is probably heavier than the problem.

## Common mistakes

- Picking a pattern first and then looking for a place to use it.
- Adding a pattern for a change that might come one day. Wait until it has appeared.
- Mixing up look-alikes: calling a decorator an adapter because both wrap an object.
- Using a pattern name with someone who does not know it and not explaining the structure.
- Treating the pattern as the goal. The goal is code that is easy to read and to change.

## Edge cases

- A problem can need no pattern. A plain method is a correct answer.
- One problem can fit two patterns. Strategy and State share a structure; the difference is who decides.
- The same pattern can be small or large: a decorator with one wrapped object is fine.
- Patterns can be removed again. If a pattern stops helping, simplify the code.

## Worked example

**Problem.** Choose a pattern, or none, for each situation.

1. "A screen creates a report with a title, an optional footer, an optional date and a font." Many optional values: **Builder**.
2. "We must use a payment library whose `charge(cents)` we cannot change; our code calls `pay(amount)`." Wrong shape: **Adapter**.
3. "Five screens each run reserve, charge and ship." Repeated sequence over several classes: **Facade**.
4. "A ticket moves from open to closed, and some actions are refused in some states." State rules: **State**.
5. "We print a number with two decimals." A plain method. **No pattern.**

In the program, `plain.send(alert)` returns `warn: disk full`, and `main` prints it. `stamped.send(alert)` calls the inner sender and adds `12:00 ` (a fixed demo prefix, not the clock): `12:00 warn: disk full`.

**Answer.** Builder, Adapter, Facade, State and no pattern; and the two output lines of the program.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why start from the problem and not from the pattern?
2. Which pattern fits "many optional values and a valid object"?
3. How do you tell an adapter from a facade?
4. How do you tell State from Strategy?
5. What do the builder and the decorator do in the sample program, and do they depend on each other?
6. When is no pattern the right answer?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Otherwise you look for places to use the pattern and add structure the problem does not need (Problem hook; Common mistakes).
2. Builder (When to use).
3. An adapter converts one class to an expected interface; a facade gives a simpler entry to a group of classes (Look-alike table).
4. In State the object changes state by its own rules; in Strategy the caller picks the way (Look-alike table).
5. The builder creates the alert, the decorator adds the time stamp when sending; they do not know each other (Template code).
6. When a plain method or class solves the problem (When to use; Edge cases).
