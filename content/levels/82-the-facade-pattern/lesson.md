# The Facade Pattern

## Learning objectives

- State the problem a facade solves: callers that must know several classes and call them in the right order.
- Write a facade with one method that coordinates several classes.
- Explain that a facade simplifies access and does not have to hide the classes behind it.
- Tell a facade from an adapter and a decorator.

### Key terms

- **Facade.** A class that offers a small, simple interface to a group of classes.
- **Subsystem.** The group of classes behind the facade, here `Inventory`, `Payment` and `Shipping`.
- **Client.** Code that uses the facade instead of the subsystem classes.
- **Orchestration.** Calling several classes in the right order and stopping when a step fails.
- **Coupling.** How much one class needs to know about another. A facade lowers the coupling between a client and the subsystem.
- **Structural pattern.** A pattern about how classes and objects are put together.

## Problem hook

To place an order, a caller must reserve the item in `Inventory`, charge the customer in `Payment` and only then call `Shipping`. If five screens of the shop each write those three steps, a change (say, a new check before shipping) must be copied five times, and one copy will be wrong.

A facade puts the sequence in one method, `placeOrder`. Callers make one call and need to know one class. The three subsystem classes stay as they are.

## Intuition

A hotel front desk. You do not call housekeeping, the kitchen and maintenance yourself. You tell the desk what you need and the staff coordinate the rest.

The facade is the front desk. It does not replace the staff; it gives guests one simple place to ask.

## When to use

- A task needs several classes called in a fixed order, and many callers repeat that sequence.
- You want callers to know one simple class and not the details of a subsystem.
- You want a clear boundary between layers, for example between the user interface and the order logic.

Do not use it when:

- There is only one class behind it: the facade only renames its methods.
- Callers really need the fine-grained control of every subsystem class.
- The facade starts to hold business rules of its own: it should only coordinate.
- You want to add behavior to one object with the same interface: that is a decorator.

| Pattern | Wraps | Interface | Question it answers |
|---|---|---|---|
| Facade | A group of classes | New and simpler | How do I give a simple entry to this group? |
| Adapter | One class | Converted to an expected one | How do I make this fit? |
| Decorator | One object | The same | How do I add behavior to this object? |

## Template code

```java
class Inventory {
    boolean reserve(String item) {
        System.out.println("inventory: reserved " + item);
        return true;
    }
}

class Payment {
    boolean charge(String customer, int cents) {
        System.out.println("payment: charged " + customer + " " + cents);
        return true;
    }
}

class Shipping {
    void ship(String customer, String item) {
        System.out.println("shipping: " + item + " to " + customer);
    }
}

class OrderFacade {
    private final Inventory inventory = new Inventory();
    private final Payment payment = new Payment();
    private final Shipping shipping = new Shipping();

    boolean placeOrder(String customer, String item, int cents) {
        if (!inventory.reserve(item)) {
            return false;
        }
        if (!payment.charge(customer, cents)) {
            return false;
        }
        shipping.ship(customer, item);
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        OrderFacade shop = new OrderFacade();
        boolean ok = shop.placeOrder("Ann", "book", 1500);
        System.out.println("done: " + ok);
    }
}
```

Output:

```text
inventory: reserved book
payment: charged Ann 1500
shipping: book to Ann
done: true
```

`OrderFacade` creates the three subsystem objects and exposes only `placeOrder`. The method reserves the item, charges the customer, and ships only if both steps succeeded; if a step returns `false`, it stops and returns `false`. `main` makes one call and does not mention `Inventory`, `Payment` or `Shipping`. The subsystem classes do not know the facade exists, so they can still be used directly when a caller needs them.

## Complexity

In this sample the facade performs the same business steps the client would have called, plus one forwarding call and the checks between steps. The benefit is fewer places that know the sequence.

The cost is one more class and a risk: if the facade grows into a place that holds many rules, it becomes a large class that everything depends on. Keep it thin.

## Common mistakes

- Putting business rules in the facade instead of coordinating. Rules belong in the subsystem classes.
- Hiding the subsystem so completely that callers who need fine control cannot get it.
- Creating a facade for a single class, which only adds a name.
- Letting subsystem classes call the facade, which creates a loop of dependencies.
- Ignoring failures: when a step returns `false`, the facade should stop and report it.

## Edge cases

- In this sample both stubs always return `true`, so the two failure cases below are paths the code allows, not paths this run takes.
- If `reserve` returns `false`, `placeOrder` returns `false` at once and no money is charged.
- If `charge` returns `false`, the item was already reserved. A real system needs a way to undo the reservation; this sample does not show it.
- Callers can still use `Inventory` directly when they need it: the facade does not forbid it.
- Two facades can exist for the same subsystem, one simple and one for administrators.

## Worked example

**Problem.** Trace `shop.placeOrder("Ann", "book", 1500)`.

1. `inventory.reserve("book")` prints `inventory: reserved book` and returns `true`.
2. `payment.charge("Ann", 1500)` prints `payment: charged Ann 1500` and returns `true`.
3. `shipping.ship("Ann", "book")` prints `shipping: book to Ann`.
4. `placeOrder` returns `true`, and `main` prints `done: true`.

**Answer.** The four lines shown above, produced by one call from `main`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does a facade solve?
2. Which class does the client know in this lesson?
3. What does `placeOrder` do when `reserve` returns `false`?
4. Does a facade have to hide the subsystem?
5. How is a facade different from an adapter?
6. When is a facade not worth adding?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Many callers repeat a sequence of calls to several classes (Problem hook).
2. `OrderFacade` only (Template code).
3. It stops and returns `false`; nothing is charged (Edge cases).
4. No; it only offers a simpler way in (Key terms; Edge cases).
5. A facade gives a new, simpler interface to a group; an adapter converts one class to an expected interface (When to use).
6. When only one class is behind it, or callers need fine control (When to use).
