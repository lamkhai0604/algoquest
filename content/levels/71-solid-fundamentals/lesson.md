# SOLID Fundamentals

## Learning objectives

- State the Single Responsibility, Open/Closed and Dependency Inversion principles and apply each to a small example.
- Add a new behavior by adding a class instead of editing existing code.
- Explain how `Checkout` depends on an interface and why that helps.
- Recognize a violation of the Liskov Substitution Principle in a subclass that breaks the base promise.
- Describe the Interface Segregation Principle as keeping interfaces small and focused.

### Key terms

- **SOLID.** Five design principles: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.
- **Single Responsibility (SRP).** A class has one reason to change.
- **Open/Closed (OCP).** Code is open for extension (add behavior) and closed for modification (no edits to working code).
- **Liskov Substitution (LSP).** A subclass object can stand in for its superclass object without breaking what callers expect. Introduced here.
- **Interface Segregation (ISP).** Many small, focused interfaces are better than one large one. Introduced here.
- **Dependency Inversion (DIP).** High-level code depends on an interface, not on a concrete class; details depend on the abstraction.
- **Extension point.** A place designed for new behavior, such as an interface that new classes implement.
- **Principle.** A guideline that helps most of the time. It is not a law and can be over-applied.

## Problem hook

A checkout applies a discount. At first there is one rule. Then marketing adds "25 percent off", then "500 cents off". If `Checkout` contains `if (type.equals("percent")) ... else if (type.equals("flat")) ...`, every new rule means editing and re-testing the checkout, and one slip breaks prices for everybody.

SOLID names a few habits that keep such changes cheap. This lesson uses three of them (SRP, OCP, DIP) in one example and introduces the other two (LSP and ISP) so you can recognize them. They are guidelines for change, not rules of Java.

## Intuition

A power strip is open for extension and closed for modification: you plug in a new device without opening the strip or rewiring the house. The strip depends on the shape of the socket (an interface), not on any particular device.

If a lamp that breaks when the strip switches on (a subclass that violates the promise) is plugged in, the strip cannot be trusted: that is the Liskov idea.

## When to use

- A new variation of behavior (another discount, another shape) is likely to be requested.
- A long `if / else if` chain on a type or a string keeps growing.
- A class would be hard to test because it creates its collaborators itself.
- A subclass overrides a method in a way that surprises callers of the base class.

## Template code

```java
interface DiscountPolicy {
    long apply(long priceCents);
}

class NoDiscount implements DiscountPolicy {
    public long apply(long priceCents) {
        return priceCents;
    }
}

class PercentOff implements DiscountPolicy {
    private final int percent;

    PercentOff(int percent) {
        this.percent = Math.max(0, Math.min(100, percent));
    }

    public long apply(long priceCents) {
        return priceCents * (100 - percent) / 100;
    }
}

class FlatOff implements DiscountPolicy {
    private final long offCents;

    FlatOff(long offCents) {
        this.offCents = Math.max(0, offCents);
    }

    public long apply(long priceCents) {
        return Math.max(0, priceCents - offCents);
    }
}

class Checkout {
    private final DiscountPolicy policy;

    Checkout(DiscountPolicy policy) {
        this.policy = policy;
    }

    long total(long priceCents) {
        return policy.apply(priceCents);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Checkout(new NoDiscount()).total(2000));
        System.out.println(new Checkout(new PercentOff(25)).total(2000));
        System.out.println(new Checkout(new FlatOff(500)).total(2000));
        System.out.println(new Checkout(new FlatOff(5000)).total(2000));
    }
}
```

Output:

```text
2000
1500
1500
0
```

`Checkout` knows only the interface `DiscountPolicy` (**DIP**). Adding a rule means adding a class such as `FlatOff`, not editing `Checkout` (**OCP**). Each class has one job (**SRP**). `PercentOff(25)` makes 2000 into 1500; `FlatOff(5000)` would go below zero, so it stops at 0. Each policy also keeps its own inputs in range: a percent is limited to 0 to 100 and a flat amount cannot be negative. The lesson assumes prices are small non-negative amounts of cents, far below the `long` limit, so the multiplication cannot overflow.

A subclass that breaks its base promise (**LSP** violation):

```java
class Account {
    protected long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    boolean withdraw(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        return true;
    }
}

class OverdraftAccount extends Account {
    OverdraftAccount(long balanceCents) {
        super(balanceCents);
    }

    @Override
    boolean withdraw(long amountCents) {
        balanceCents = balanceCents - amountCents;
        return true;
    }
}

public class Main {
    static void spend(Account account) {
        boolean ok = account.withdraw(500);
        System.out.println(ok + " " + account.balanceCents);
    }

    public static void main(String[] args) {
        spend(new Account(300));
        spend(new OverdraftAccount(300));
    }
}
```

Output:

```text
false 300
true -200
```

The base `Account` promises that `withdraw` refuses amounts above the balance. `OverdraftAccount` accepts them and the balance becomes -200. Code written for `Account`, such as `spend`, now gets a different result for the substituted object.

## Complexity

The principles add classes and indirection, so there is more to read: four small classes instead of one method with an `if` chain. The gain shows when the number of variations grows: each new variation is one new class with no edit to the old ones.

Do not apply them to code that will never change. A program with one discount rule and no plan for more does not need a `DiscountPolicy`. The skill is knowing where change will come.

## Common mistakes

- Creating an interface for every class "just in case". Add the extension point where change is likely.
- Treating SOLID as a checklist to satisfy, instead of a way to lower the cost of change.
- Writing a subclass that quietly relaxes or breaks the base class's rules, as `OverdraftAccount` does.
- Making one large interface so that implementers need methods they do not use (ISP).
- Editing `Checkout` for every new discount while also having a `DiscountPolicy`, which defeats the point.

## Edge cases

- `FlatOff(5000)` on 2000 returns 0 through `Math.max`, so this policy never gives a negative price. `PercentOff(125)` is limited to 100 percent and gives 0, and a negative flat amount is treated as 0. Each policy has to enforce its own rule; one `Math.max` does not protect the others.
- `NoDiscount` is a valid policy: the "do nothing" case is also an object.
- A subclass may add behavior and still obey LSP if it keeps the base promise.
- If `OverdraftAccount` is a real product, it should not extend `Account`, or the base promise should be stated differently.

## Worked example

**Problem.** Add a "buy one, get 10 percent off" discount without editing existing code, and name the principles used.

1. Write `class TenPercentOff implements DiscountPolicy` with `apply(price)` returning `price * 90 / 100`.
2. Use it: `new Checkout(new TenPercentOff()).total(2000)` returns 1800.
3. `Checkout`, `NoDiscount`, `PercentOff` and `FlatOff` were not edited: **OCP**.
4. `Checkout` holds a `DiscountPolicy`, not a concrete class: **DIP**.
5. Each class has one reason to change: **SRP**.

For the Liskov check: `spend(new OverdraftAccount(300))` prints `true -200`, but the base promise was `false 300`. The substitute breaks the caller's expectation.

**Answer.** The new discount needed one new class and zero edits. The `OverdraftAccount` example shows what LSP warns against.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does the Open/Closed Principle ask for?
2. Why does `Checkout` depend on `DiscountPolicy` and not on `PercentOff`?
3. What is the one reason each of `NoDiscount`, `PercentOff` and `FlatOff` has to change?
4. How does `OverdraftAccount` break the Liskov Substitution Principle?
5. What does the Interface Segregation Principle say in one sentence?
6. Give one case where applying these principles is not worth the extra classes.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Add new behavior by adding code (a new class), not by editing code that already works (Key terms; Worked example).
2. So that any policy can be used without changing `Checkout`; this is dependency inversion (Template code; Key terms).
3. Each has one rule; only a change to that rule changes the class (Key terms; Template code).
4. It accepts withdrawals that the base class rejects, so code written for `Account` gets a different result (Template code; Worked example).
5. Prefer small, focused interfaces over one large interface (Key terms).
6. Code with one rule that is unlikely to change; extra classes would only add reading cost (Complexity).
