# The State Pattern

## Learning objectives

- State the problem the State pattern solves: methods full of `if` checks on a status field.
- Write a state interface and one class per state, where the action methods (`pay` and `ship`) return the next state.
- Let the context hold the current state and forward calls to it.
- Tell State from Strategy: who changes the object, and why.

### Key terms

- **State pattern.** Each state of an object is a class. The object forwards its methods to the current state object.
- **Context.** The object whose behavior depends on its state, here `Order`.
- **State object.** An object for one state, here `NewState`, `PaidState` and `ShippedState`.
- **Transition.** A move from one state to another, such as paying a new order.
- **Invalid transition.** An action that is not allowed in the current state, such as shipping an unpaid order.
- **Behavioral pattern.** A pattern about how objects share work and communicate.

## Problem hook

An order can be new, paid or shipped. With a `status` string, every method starts with a chain: `if (status.equals("NEW")) ... else if (status.equals("PAID")) ...`. Adding a fourth state means editing every method, and a forgotten branch lets an unpaid order ship.

With the State pattern each state is a class that knows what is allowed in that state and which state comes next. The order only asks its current state.

## Intuition

A traffic light does not check "what colour am I?" before every action. Each colour has its own behavior and a rule for what follows. Red waits; green lets cars go.

Each state class is one colour. The order holds the colour it is in now and changes it when told.

## When to use

- An object behaves differently depending on its state, and the same checks appear in several methods.
- There are clear rules for which actions are allowed in which state.
- New states are likely to be added.

Do not use it when:

- There are two simple states and one `boolean` is clear.
- The states hardly differ in behavior: a field is enough.
- You are swapping interchangeable ways to do one job, not following lifecycle rules: that is a strategy.

| | State | Strategy |
|---|---|---|
| Who picks the object? | Transition rules, here inside the state classes (the context could own them instead) | Usually the caller or configuration |
| Do the objects know each other? | Often: a state names the next state | No: they are independent |
| What changes over time? | The current state, following the lifecycle | The strategy can be swapped, but only when someone chooses a different algorithm |
| Question | What can I do now, and what comes next? | Which way should this job be done? |

## Template code

```java
interface OrderState {
    OrderState pay();

    OrderState ship();

    String name();
}

class NewState implements OrderState {
    public OrderState pay() {
        return new PaidState();
    }

    public OrderState ship() {
        System.out.println("cannot ship an unpaid order");
        return this;
    }

    public String name() {
        return "NEW";
    }
}

class PaidState implements OrderState {
    public OrderState pay() {
        System.out.println("already paid");
        return this;
    }

    public OrderState ship() {
        return new ShippedState();
    }

    public String name() {
        return "PAID";
    }
}

class ShippedState implements OrderState {
    public OrderState pay() {
        System.out.println("already paid");
        return this;
    }

    public OrderState ship() {
        System.out.println("already shipped");
        return this;
    }

    public String name() {
        return "SHIPPED";
    }
}

class Order {
    private OrderState state = new NewState();

    void pay() {
        state = state.pay();
    }

    void ship() {
        state = state.ship();
    }

    String status() {
        return state.name();
    }
}

public class Main {
    public static void main(String[] args) {
        Order order = new Order();
        System.out.println(order.status());
        order.ship();
        order.pay();
        System.out.println(order.status());
        order.pay();
        order.ship();
        System.out.println(order.status());
        order.ship();
    }
}
```

Output:

```text
NEW
cannot ship an unpaid order
PAID
already paid
SHIPPED
already shipped
```

`OrderState` has `pay`, `ship` and `name`. Each method returns the state the order should be in afterwards. `NewState.pay()` returns a `PaidState`; `NewState.ship()` prints a message and returns `this`, which means no change. `Order` keeps one `state` field and replaces it with the returned value: `state = state.pay()`. There is no `if` chain in `Order`. The program shows `NEW`, then a refused `ship`, then `PAID`, a repeated `pay` that is refused, `SHIPPED` and a repeated `ship` that is refused.

## Complexity

A call costs one method call on the current state, plus creating a new state object when the state changes. This is constant time.

The cost is the number of classes: one per state, and every state implements every action. For a few states with real rules this is clearer than `if` chains. For a tiny machine it is more code than needed. State objects without fields can also be shared instead of created again, which this lesson does not do.

## Common mistakes

- Using State for two states that one `boolean` handles clearly.
- Forgetting to store the returned state, so the order never changes: `state.pay();` alone does nothing to `state`.
- Putting rules for all states in the context again, which brings the `if` chain back.
- Making states depend on many details of the context, so they cannot be understood alone.
- Treating State as Strategy. In State the object moves between states by its own rules.

## Edge cases

- Shipping a new order prints `cannot ship an unpaid order` and the order stays `NEW`.
- Paying twice prints `already paid` and the state stays `PAID`.
- A final state (`SHIPPED`) refuses every further change.
- Adding a state such as `CANCELLED` means a new class and edits to the states that can reach it; `Order` is unchanged.

## Worked example

**Problem.** Trace the `main` program.

1. A new `Order` is in `NewState`: `status()` is `NEW`.
2. `ship()`: `NewState.ship()` prints `cannot ship an unpaid order` and returns itself.
3. `pay()`: `NewState.pay()` returns a `PaidState`. `status()` is `PAID`.
4. `pay()`: `PaidState.pay()` prints `already paid`.
5. `ship()`: `PaidState.ship()` returns a `ShippedState`. `status()` is `SHIPPED`.
6. `ship()`: `ShippedState.ship()` prints `already shipped`.

**Answer.** `NEW`, `cannot ship an unpaid order`, `PAID`, `already paid`, `SHIPPED`, `already shipped`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does the State pattern solve?
2. What does each state method return?
3. Why must `Order` store the returned state?
4. What happens when you ship a new order?
5. How is State different from Strategy?
6. When is a plain `boolean` or `enum` enough?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Repeated `if` checks on a status field in many methods (Problem hook).
2. The state the order should be in afterwards, often `this` (Template code).
3. Otherwise the order never changes state (Common mistakes).
4. It prints a message and stays new (Edge cases).
5. In State the object moves through a lifecycle by transition rules; in Strategy someone picks an interchangeable way to do one job (When to use).
6. When there are two simple states or the states hardly differ (When to use).
