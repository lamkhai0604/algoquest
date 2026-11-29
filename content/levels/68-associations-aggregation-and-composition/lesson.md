# Associations, Aggregation, and Composition

## Learning objectives

- Describe three ways objects relate: association, aggregation and composition.
- Decide from the lifetime of the parts whether a relationship is aggregation or composition.
- Write a class that keeps a list of other objects it does not own (aggregation).
- Write a class that creates and owns its parts (composition).
- Predict what happens to the parts when the whole is no longer used.

### Key terms

- **Association.** One object knows or uses another, for example a member who borrows a book. It is the general relationship.
- **Aggregation.** A whole has parts that can exist without it and can be shared, such as players on teams.
- **Composition.** A whole exclusively owns its parts. The parts are created by the whole, are not shared, and have no meaning without it, such as the lines of an order. This is the stricter UML sense (composite aggregation); in OOP 13 the same word meant any object that holds another as a field and delegates to it. Creating a part inside the whole is a common sign of ownership, but ownership is a design rule that you write down and enforce, not something Java checks.
- **Lifetime.** How long an object exists. The lifetime of a part compared with its whole separates aggregation from composition.
- **Multiplicity.** How many objects can be on each side of a relationship: one, many (`0..*`), and so on.
- **Ownership.** The whole is responsible for creating and handling its parts, and no outside code keeps references to them.
- **Navigability.** Which side holds the reference. A `Team` knows its `Player` objects; a `Player` need not know its teams.
- **Shared part.** A part that more than one whole refers to. Sharing means the relationship is not composition.

## Problem hook

A sports program keeps teams and players. A player can be on two teams, and when a team is dissolved the player still exists. An online shop keeps orders and order lines. A line makes no sense without its order, and when the order is deleted the lines go with it.

Both cases are "has-a" in code, a field holding other objects, and look the same in Java. The difference is a design decision about lifetime and sharing. Writing it down changes how you create the parts, who may hold references to them, and what you must clean up.

## Intuition

A library card holds a list of books borrowed: the books exist on their own and are returned to the shelf, so the card only aggregates them. A book has pages: tear the book up and the pages are gone, and nobody else uses those pages, so the book is composed of its pages.

The quick question to ask is "if the whole disappears, should the part disappear too?" Java has no automatic part destruction: a part "disappears" when no live reference to it remains, so the design must keep references from leaking out. Yes: composition. No: aggregation or a plain association.

## When to use

- You must choose how a field that holds other objects is created and who else may keep references to them.
- The words "belongs to" or "is made of" appear in the requirements (composition).
- The words "has" or "is on" appear and the parts live on their own (aggregation).
- You want to document a design so teammates know which class is responsible for the parts.

## Template code

```java
import java.util.ArrayList;
import java.util.List;

class Player {
    private final String name;

    Player(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }
}

class Team {
    private final String name;
    private final List<Player> players = new ArrayList<>();

    Team(String name) {
        this.name = name;
    }

    void add(Player player) {
        players.add(player);
    }

    int size() {
        return players.size();
    }
}

class OrderLine {
    private final String item;
    private final int quantity;
    private final long unitCents;

    OrderLine(String item, int quantity, long unitCents) {
        this.item = item;
        this.quantity = quantity;
        this.unitCents = unitCents;
    }

    long totalCents() {
        return quantity * unitCents;
    }
}

class Order {
    private final List<OrderLine> lines = new ArrayList<>();

    void addLine(String item, int quantity, long unitCents) {
        lines.add(new OrderLine(item, quantity, unitCents));
    }

    long totalCents() {
        long total = 0;
        for (OrderLine line : lines) {
            total = total + line.totalCents();
        }
        return total;
    }
}

public class Main {
    public static void main(String[] args) {
        Player mai = new Player("Mai");
        Team reds = new Team("Reds");
        Team blues = new Team("Blues");
        reds.add(mai);
        blues.add(mai);
        reds = null;
        System.out.println(blues.size() + " " + mai.getName());

        Order order = new Order();
        order.addLine("pen", 3, 150);
        order.addLine("book", 1, 1200);
        System.out.println(order.totalCents());
    }
}
```

Output:

```text
1 Mai
1650
```

`Team` aggregates players: they are created outside and passed in with `add`, and the same `mai` is in two teams. After `reds = null`, `blues` still has her. `Order` composes order lines: `addLine` creates each `OrderLine` inside the order, and no outside code holds a reference to it. The total is 3 × 150 + 1 × 1200 = 1650 cents.

## Complexity

The relationships cost nothing in time: a field that refers to other objects is a reference, and a list of `n` parts takes space proportional to `n`. Walking through the parts takes time proportional to `n`.

The cost is in reasoning. With aggregation a change to a shared part (a player's name) is seen by every team that holds it, as in OOP 6. With composition the whole should hand out only values or copies, so that no one changes a part behind its back.

## Common mistakes

- Treating every has-a as composition. If a part is shared, composition is wrong, because removing one whole must not remove the part.
- Letting a composed part escape: a method that returns the internal list lets outside code change the parts.
- Creating a part outside and passing it in when the whole is meant to own it. Two wholes may then share it.
- Believing that `reds = null` removes `mai`. The other team still refers to her.
- Drawing the diagram first and the code second without checking lifetime. The code decides what really happens.

## Edge cases

- A part in two wholes (a player on two teams) is aggregation, not composition.
- An empty whole (an order with no lines) is allowed and its total is `0`.
- A composition may hold a list that is empty at first and filled later through the whole's own methods.
- A whole may hold the same part twice; the list then contains the same reference twice.

## Worked example

**Problem.** Decide the relationship for each pair and trace the template program.

1. Team and Player: players exist without a team and may be on several: aggregation.
2. Order and OrderLine: a line makes no sense without its order and is created by it: composition.
3. Member and Book (borrowed): the member knows the book for a while: association.
4. In `main`, `mai` is added to `reds` and `blues`. Setting `reds = null` drops one reference to a team; `blues` still has one entry and `mai` still exists, so the program prints `1 Mai`.
5. The order holds two lines: 3 × 150 = 450 and 1 × 1200 = 1200, so `totalCents()` is 1650.

**Answer.** `1 Mai` and `1650`. Aggregation lets parts outlive the whole; composition ties them together.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What question separates composition from aggregation?
2. Why is the relationship between a team and its players aggregation?
3. Why is the relationship between an order and its lines composition?
4. In the template, why does `blues.size()` stay 1 after `reds = null`?
5. What goes wrong if an order returns its internal list of lines to outside code?
6. Is a member borrowing a book composition? Explain.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Should the part disappear when the whole disappears, and may others share it? (Intuition; Key terms).
2. Players exist without a team and can be on several teams (Worked example).
3. A line has no meaning without its order and is created and held only by it (Worked example; Template code).
4. `reds = null` only drops one reference to the team; the player and the other team are unchanged (Worked example).
5. Outside code could change or remove lines behind the order's back, so the order cannot guarantee its total (Common mistakes).
6. No. A member and a book exist separately and only know each other for a while; it is an association (Worked example).
