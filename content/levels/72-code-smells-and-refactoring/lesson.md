# Code Smells and Refactoring

## Learning objectives

- Recognize common smells: long method, duplicated code, magic values and a chain that tests a type.
- Explain why a smell is a hint to look and not a proof of a bug.
- Refactor a type-testing chain into polymorphism without changing behavior.
- Keep behavior fixed by comparing output before and after.
- Choose small refactoring steps and run a check after each.

### Key terms

- **Code smell.** A surface sign that the design may be weak, such as a very long method. It tells you where to look.
- **Refactoring.** Improving the structure of code without changing what it does.
- **Magic value.** A bare number or string with a hidden meaning, such as `-1` for "unknown kind" or `"express"`.
- **Duplicated code.** The same logic written in several places, so a fix must be made in all of them.
- **Long method.** A method that does so much that it is hard to read or test.
- **Replace conditional with polymorphism.** Replace an `if / else if` chain on a type with a method that each class overrides.
- **Safety net.** A check that tells you quickly whether behavior changed, such as a printed result or a test (OOP 20).
- **Small step.** A change you can verify in a minute. Many small steps are safer than one large one.

## Problem hook

An order class decides the shipping cost by testing a string: `"standard"`, `"express"`, `"pickup"`. It returns `-1` for any other kind, and a caller who forgets to check `-1` adds a negative number to the total. Each new shipping kind adds another branch.

Nothing here is a bug today, but the code is hard to extend and easy to misuse. These signs are called smells. Refactoring removes them step by step while the program keeps giving the same answers.

## Intuition

A cluttered desk is not broken, but you lose time finding things and sometimes misplace an important paper. Tidying is not new work: the same tasks get done, with less risk.

Refactoring is tidying code. The rule is never to change the work while tidying: if the output changes, you did not tidy, you edited.

## When to use

- You must add a variation and the code has a long chain of `if / else if` on a kind or a string.
- The same lines appear in several places.
- A method is too long to describe in one sentence.
- A value such as `-1` or `"express"` means something that only the author remembers.

## Template code

```java
class OrderBefore {
    String kind;
    long priceCents;

    OrderBefore(String kind, long priceCents) {
        this.kind = kind;
        this.priceCents = priceCents;
    }

    long shipping() {
        if (kind.equals("standard")) {
            return 500;
        } else if (kind.equals("express")) {
            return 1500;
        } else if (kind.equals("pickup")) {
            return 0;
        }
        return -1;
    }
}

interface Shipping {
    long cost();
}

class Standard implements Shipping {
    public long cost() {
        return 500;
    }
}

class Express implements Shipping {
    public long cost() {
        return 1500;
    }
}

class Pickup implements Shipping {
    public long cost() {
        return 0;
    }
}

class OrderAfter {
    private final Shipping shipping;
    private final long priceCents;

    OrderAfter(Shipping shipping, long priceCents) {
        this.shipping = shipping;
        this.priceCents = priceCents;
    }

    long totalCents() {
        return priceCents + shipping.cost();
    }
}

public class Main {
    public static void main(String[] args) {
        OrderBefore before = new OrderBefore("express", 2000);
        System.out.println(before.priceCents + before.shipping());
        OrderAfter after = new OrderAfter(new Express(), 2000);
        System.out.println(after.totalCents());
        System.out.println(new OrderBefore("drone", 2000).shipping());
    }
}
```

Output:

```text
3500
3500
-1
```

`OrderBefore` chooses the shipping by a string chain and returns `-1` for an unknown kind. `OrderAfter` holds a `Shipping` object, and each kind is a small class. For price 2000 and express shipping both versions give 2000 + 1500 = 3500. The unknown kind `"drone"` in the old version silently returns `-1`; in the new version there is no `Shipping` class for `"drone"`, so such a kind cannot be built without writing one. A text typed by a user must still be converted to a `Shipping` object, and that conversion is where an unknown text is handled (as in the factory of OOP 21).

## Complexity

Refactoring changes structure, so run time is almost unchanged. The refactored version adds a method call through an interface, which is negligible.

The cost is the work of the change and the risk of breaking something. Reduce the risk with small steps and a fast check after each one. If you cannot check that behavior is the same, write the check first (OOP 20) and refactor second.

## Common mistakes

- Refactoring and changing behavior in the same step. If the output changes you cannot tell which change did it.
- Refactoring without any check. A smell is a reason to look, not a license to rewrite blindly.
- Fixing a smell that does not matter, such as a method that is long but will never change.
- Replacing a string chain with polymorphism when there are only two stable cases and the chain is clear.
- Leaving the old code next to the new code. Remove what is no longer used.

## Edge cases

- An unknown kind such as `"drone"` returns `-1` in the old version; this is a hidden failure that callers may forget to handle.
- A third kind can be added to the new version by adding a class, without opening `OrderAfter`.
- Two shipping kinds with the same cost can be two objects or one parameterized class.
- If the string kind comes from user input, convert it to an object once, at the edge of the program.

## Worked example

**Problem.** Refactor the shipping chain step by step and prove nothing changed.

1. Smells: the chain tests a string, `-1` is a magic value, and each new kind edits the class.
2. Check first: run the old code on `express`, price 2000. It gives 2000 + 1500 = 3500.
3. Step 1: introduce `interface Shipping { long cost(); }` and a class per kind.
4. Step 2: make `OrderAfter` hold a `Shipping` and compute `priceCents + shipping.cost()`.
5. Run again: 3500. Same result for this input, so this step looks safe. A fuller check would also run `standard` and `pickup`.
6. In the new version the `-1` case is gone for the kinds that can be created: an unknown kind can no longer reach `price`. Text from outside the program still has to be converted to a kind and checked at that boundary (a separate change from the restructuring).

**Answer.** `3500` before and after. The structure improved and the answer stayed the same.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is a code smell, and is it the same as a bug?
2. Which smells does `OrderBefore.shipping()` show?
3. What does "replace conditional with polymorphism" mean in this example?
4. How do you know a refactoring did not change behavior?
5. Why is `-1` a risky way to report an unknown kind?
6. When might you decide not to refactor a smell?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A hint that the design may be weak; it is not a bug, only a place to look (Key terms).
2. A type-testing chain, a magic value `-1` and edits for every new kind (Worked example).
3. Each shipping kind becomes a class with its own `cost()`, and the chain disappears (Worked example).
4. Run the same input before and after and compare the output (Worked example).
5. A caller who forgets to check it adds a negative amount silently (Edge cases; Common mistakes).
6. When the code is clear, stable and will not change, the effort is not worth it (Common mistakes).
