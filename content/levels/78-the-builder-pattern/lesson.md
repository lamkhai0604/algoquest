# The Builder Pattern

## Learning objectives

- State the problem a builder solves: constructors with many parameters, many of them optional.
- Write a builder with chained setter methods and a `build()` method that returns an immutable object.
- Set defaults for optional values and check required ones in `build()`.
- Explain why a builder is not needed for an object with two or three plain fields.

### Key terms

- **Builder.** An object that collects the parts of another object step by step and then creates it with `build()`.
- **Telescoping constructors.** Several constructors with more and more parameters, such as `Order(a)`, `Order(a, b)` and `Order(a, b, c, d)`. They are hard to read and easy to call in the wrong order.
- **Fluent interface.** Methods that return `this`, so calls chain: `builder.size("large").quantity(2)`.
- **Immutable object.** An object whose fields cannot change after it is created.
- **Required and optional values.** A required value must be given (here, the customer); an optional one has a default.
- **Creational pattern.** A pattern about how objects are created.

## Problem hook

A pizza shop creates orders with a customer, a size, extra cheese and a quantity. With plain constructors, a call looks like `new Order("Ben", "large", true, 2)`. Which option does `true` set? Add a fifth option and you need yet another constructor, or every call has to change. The usual fix, one constructor for each combination, grows fast.

A builder lets the caller name each value as it sets it: `.size("large").extraCheese(true)`. Values left out keep a default, and one `build()` call checks the whole order before it exists.

## Intuition

Ordering a sandwich at a counter: you say "wheat bread, no onions, extra cheese", one item at a time, and the cook assembles it when you are done. You never hand over a form with twelve boxes in a fixed order.

The builder is the order form you fill in one answer at a time. `build()` is the moment the cook starts.

## When to use

- An object has several optional values and you want call sites that read clearly.
- The object must be valid and unchangeable once created, so all checks belong in one place.
- The same object is created in different shapes (a small order, a large order with extras).
- You would otherwise write many constructors for combinations of parameters.

Do not use it when:

- The object has two or three plain fields: a normal constructor is shorter and clear.
- Every value is required: a constructor that takes them in order is enough.
- The object is a plain data holder that changes often: a builder adds a class for no gain.
- A language feature already gives named parameters and defaults, so the call site is readable without one.

Not the same as `StringBuilder`. `StringBuilder` is a Java class that appends text and returns itself, so it looks like a builder, but it is a mutable buffer for text, not the classic Builder pattern that creates a different, finished object.

## Template code

```java
class Order {
    private final String customer;
    private final String size;
    private final boolean extraCheese;
    private final int quantity;

    private Order(Builder b) {
        this.customer = b.customer;
        this.size = b.size;
        this.extraCheese = b.extraCheese;
        this.quantity = b.quantity;
    }

    public String toString() {
        return quantity + " x " + size + " pizza for " + customer
                + (extraCheese ? " with extra cheese" : "");
    }

    static class Builder {
        private String customer;
        private String size = "medium";
        private boolean extraCheese = false;
        private int quantity = 1;

        Builder customer(String customer) {
            this.customer = customer;
            return this;
        }

        Builder size(String size) {
            this.size = size;
            return this;
        }

        Builder extraCheese(boolean extraCheese) {
            this.extraCheese = extraCheese;
            return this;
        }

        Builder quantity(int quantity) {
            this.quantity = quantity;
            return this;
        }

        Order build() {
            if (customer == null) {
                throw new IllegalStateException("customer is required");
            }
            if (quantity < 1) {
                throw new IllegalStateException("quantity must be at least 1");
            }
            return new Order(this);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Order simple = new Order.Builder().customer("Ann").build();
        Order big = new Order.Builder()
                .customer("Ben")
                .size("large")
                .extraCheese(true)
                .quantity(2)
                .build();
        System.out.println(simple);
        System.out.println(big);
        try {
            new Order.Builder().size("small").build();
        } catch (IllegalStateException e) {
            System.out.println("error: " + e.getMessage());
        }
    }
}
```

Output:

```text
1 x medium pizza for Ann
2 x large pizza for Ben with extra cheese
error: customer is required
```

`Order` has a private constructor, so code outside `Order` can create one only through `Order.Builder`. Each setter returns the builder, so calls chain. `build()` checks that a customer was given and that the quantity is at least 1, then creates the `Order`. The third call in `main` skips the customer, so `build()` throws and the program prints the message. The order itself has no setters, so it cannot change later.

## Complexity

Building an order costs one call per value plus one `build()`, so time is proportional to the number of values set, which is small. The price of the pattern is code: one extra nested class with one method per field.

The benefit is readable call sites and one place for validation. For three plain fields the extra class costs more than it saves.

## Common mistakes

- Using a builder for a class with two or three fields. A constructor is simpler.
- Forgetting to validate in `build()`, so an invalid object can exist.
- Letting the finished object keep a reference to the builder or exposing setters on it, which makes it mutable again.
- Reusing one builder for two different objects without resetting it, so values leak from the first into the second.
- Confusing it with `StringBuilder`, which is a text buffer and not a way to create a validated object.

## Edge cases

- A missing required value: `build()` throws `IllegalStateException` with a clear message, as in the third call.
- A value set twice: the last call wins, because each setter overwrites the field.
- No optional values set: defaults apply, so `new Order.Builder().customer("Ann").build()` gives one medium pizza.
- A builder reused after `build()`: it still holds its values, so a second `build()` makes a second order with the same values (a different object; `Order` does not override `equals`).

## Worked example

**Problem.** Show what `new Order.Builder().customer("Ben").size("large").extraCheese(true).quantity(2).build()` produces.

1. `customer` sets `Ben`; `size` sets `large`; `extraCheese` sets `true`; `quantity` sets `2`. The default `medium` and `1` are overwritten.
2. `build()` checks that the customer is not `null` and the quantity is at least 1. Both pass.
3. The private constructor copies the four values into the new `Order`.
4. `toString` prints `2 x large pizza for Ben with extra cheese`.

For the first order only the customer is set, so the defaults give `1 x medium pizza for Ann`. For the third, no customer is set, so `build()` throws and the program prints `error: customer is required`.

**Answer.** The output is the three lines shown above.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem do many constructor parameters cause?
2. Why does `Order` have a private constructor?
3. What does each setter on the builder return, and why?
4. Where do the checks for a valid order live?
5. What does the builder do when an optional value is not set?
6. When is a builder not worth writing?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Calls are hard to read and easy to get in the wrong order, and each new option needs another constructor or a change to every call (Problem hook).
2. So code outside `Order` creates orders only through the builder, which checks them first (Template code).
3. It returns `this`, so calls can be chained (Key terms).
4. In `build()`, in one place (Template code; Complexity).
5. The field keeps its default value (Edge cases).
6. When the object has only a few plain fields or every value is required (When to use).
