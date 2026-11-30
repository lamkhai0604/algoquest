# Object Collections, Lifecycle, and the Game Character Simulator

## Learning objectives

- Keep many objects in a `List<GameCharacter>` and use `add`, `get`, `size` and `remove`.
- Loop over a list with for-each and with an index.
- Remove elements safely by looping backward with an index.
- Describe the life of an object from `new` to unreachable.
- Combine inheritance, interfaces, polymorphism and collections in a small simulator.

### Key terms

- **List.** An ordered collection that grows and shrinks. `ArrayList` is the usual implementation.
- **`List<GameCharacter>`.** A list whose elements are `GameCharacter` references. The part in angle brackets is the element type.
- **Index.** The position of an element, starting from 0. `party.get(0)` is the first element.
- **For-each loop.** `for (GameCharacter c : party)` visits every element in order without an index.
- **Lifecycle.** The stages of an object: created with `new`, used, no longer reachable.
- **Reachable.** An object is reachable while it can be reached from a running method's variables, a static field or another reachable object. A reference held only by an unreachable object does not count.
- **Garbage collection.** Java may reclaim the memory of objects that are no longer reachable, at a time it chooses. You do not delete objects yourself.
- **Simulation.** A program that imitates a situation step by step. The game simulator here runs in plain Java and nothing is simulated beyond the rules you wrote.

## Problem hook

A battle has a changing number of characters: heroes join, monsters die and leave. An array has a fixed size and cannot shrink. The program needs a collection that grows and shrinks and still works with the polymorphism of OOP 10.

A `List<GameCharacter>` holds references to objects of any subclass. Removing a dead character takes one call, but removing inside a for-each loop breaks the loop, so this lesson also shows the safe way. The module ends with a simulator where heroes and monsters fight until one side is gone.

## Intuition

A guest list for a party: names are added when people accept and crossed out when they cancel. Crossing out a name does not make the person disappear; it only means the host no longer knows them. If nobody else knows them either, they are gone from the host's world.

A list holds references in the same way. Removing a reference from the list does not destroy the object, but when no reference is left anywhere, the object can no longer be used, and Java clears its memory later.

## When to use

- The number of objects changes while the program runs.
- You need to process every object of a group in the same way (polymorphism).
- You want to add or remove an element without writing the shifting code yourself.
- You need to keep the order in which objects were added.

## Template code

```java
import java.util.ArrayList;
import java.util.List;

class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    boolean isAlive() {
        return health > 0;
    }

    void takeDamage(int amount) {
        health = Math.max(0, health - amount);
    }
}

public class Main {
    public static void main(String[] args) {
        List<GameCharacter> party = new ArrayList<>();
        party.add(new GameCharacter("Bron", 30));
        party.add(new GameCharacter("Sera", 15));
        party.add(new GameCharacter("Ilyra", 40));
        System.out.println(party.size());
        for (GameCharacter c : party) {
            c.takeDamage(20);
        }
        for (int i = party.size() - 1; i >= 0; i--) {
            if (!party.get(i).isAlive()) {
                party.remove(i);
            }
        }
        System.out.println(party.size());
        for (GameCharacter c : party) {
            System.out.println(c.name + " " + c.health);
        }
    }
}
```

Output:

```text
3
2
Bron 10
Ilyra 20
```

Three characters are added; each takes 20 damage. Sera had 15 health, so she dies. The second loop goes from the last index to the first, so that removing `party.get(i)` does not shift the elements that are still to be visited. Two characters remain.

## Complexity

`get(i)` takes constant time, and `add` at the end takes constant time amortized (an occasional add must grow the internal storage and takes longer, but the cost spread over many adds stays constant). `remove(i)` takes time proportional to the number of elements after it, because later elements shift left. A loop over `n` elements with removals therefore takes at most about `n²` steps in the worst case, which is fine for a party and a poor choice for a million elements.

Memory is released by Java: when the last reference to a removed object disappears, the object becomes unreachable and its memory can be reused. There is no `delete`.

## Common mistakes

- Removing from a list inside a for-each loop. Java usually throws a `ConcurrentModificationException`, and in some cases (such as removing the second-to-last element) silently skips elements, so use an index loop going backward or `removeIf`.
- Removing in a forward index loop without adjusting `i`. The element after a removed one is skipped.
- Using an index that does not exist. `get(3)` on a list of three throws `IndexOutOfBoundsException`.
- Believing `remove` destroys the object. Other variables may still refer to it.
- Using `==` to look for an object by content. Compare names with `.equals()` (OOP 6).

## Edge cases

- An empty list: `size()` is 0, loops run zero times, `get(0)` throws.
- Two list entries may refer to the same object (aliasing).
- `remove(i)` returns the removed element, which can be kept in a variable.
- Adding `null` to an `ArrayList` is allowed, and calling a method on it later throws.

## Worked example

**Problem.** Trace the template and then run the simulator.

1. After three `add` calls: Bron 30, Sera 15, Ilyra 40; `size()` is 3.
2. After 20 damage each: Bron 10, Sera 0 (health never goes below 0 because of `Math.max`), Ilyra 20.
3. Backward loop: `i = 2` Ilyra alive; `i = 1` Sera is dead, so remove index 1; `i = 0` Bron alive. `size()` is 2.

The milestone simulator follows:

```java
import java.util.ArrayList;
import java.util.List;

interface Healer {
    int heal(GameCharacter target);
}

abstract class GameCharacter {
    private final String name;
    private int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    String getName() {
        return name;
    }

    int getHealth() {
        return health;
    }

    boolean isAlive() {
        return health > 0;
    }

    void takeDamage(int amount) {
        health = Math.max(0, health - amount);
    }

    void restore(int amount) {
        if (isAlive()) {
            health = health + amount;
        }
    }

    abstract int attack();
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name, 100);
    }

    @Override
    int attack() {
        return 12;
    }
}

class Mage extends GameCharacter {
    Mage(String name) {
        super(name, 60);
    }

    @Override
    int attack() {
        return 18;
    }
}

class Cleric extends GameCharacter implements Healer {
    Cleric(String name) {
        super(name, 70);
    }

    @Override
    int attack() {
        return 6;
    }

    @Override
    public int heal(GameCharacter target) {
        target.restore(20);
        return target.getHealth();
    }
}

class Monster extends GameCharacter {
    private final int power;

    Monster(String name, int health, int power) {
        super(name, health);
        this.power = power;
    }

    @Override
    int attack() {
        return power;
    }
}

public class Main {
    static GameCharacter firstAlive(List<GameCharacter> side) {
        for (GameCharacter c : side) {
            if (c.isAlive()) {
                return c;
            }
        }
        return null;
    }

    static int countAlive(List<GameCharacter> side) {
        int count = 0;
        for (GameCharacter c : side) {
            if (c.isAlive()) {
                count = count + 1;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        List<GameCharacter> heroes = new ArrayList<>();
        heroes.add(new Warrior("Bron"));
        heroes.add(new Mage("Ilyra"));
        Cleric cleric = new Cleric("Mira");
        heroes.add(cleric);
        List<GameCharacter> monsters = new ArrayList<>();
        monsters.add(new Monster("Goblin", 40, 9));
        monsters.add(new Monster("Ogre", 90, 20));

        int round = 1;
        while (firstAlive(heroes) != null && firstAlive(monsters) != null) {
            for (GameCharacter hero : heroes) {
                GameCharacter target = firstAlive(monsters);
                if (hero.isAlive() && target != null) {
                    target.takeDamage(hero.attack());
                }
            }
            for (GameCharacter monster : monsters) {
                GameCharacter target = firstAlive(heroes);
                if (monster.isAlive() && target != null) {
                    target.takeDamage(monster.attack());
                }
            }
            if (cleric.isAlive() && firstAlive(heroes) != null) {
                cleric.heal(firstAlive(heroes));
            }
            System.out.println("Round " + round + ": " + countAlive(heroes) + " heroes, "
                + countAlive(monsters) + " monsters");
            round = round + 1;
        }
        System.out.println(firstAlive(heroes) == null ? "Monsters win" : "Heroes win");
    }
}
```

Output:

```text
Round 1: 3 heroes, 2 monsters
Round 2: 3 heroes, 1 monsters
Round 3: 3 heroes, 1 monsters
Round 4: 3 heroes, 0 monsters
Heroes win
```

The abstract class holds private state and rules, `Cleric` implements `Healer`, monsters and heroes live in lists, and each round all living heroes attack the first living monster, the monsters attack the first living hero, and the cleric heals. This is a plain Java program that follows the rules written in it; the output is what the code produces, not a prediction about any real game.

**Answer.** `3`, `2`, `Bron 10`, `Ilyra 20` for the list example; the heroes win in four rounds in the simulator.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the type `List<GameCharacter>` and what can it hold?
2. Why does the removal loop in the template go from the last index to the first?
3. What does `remove(i)` do to the element and to the elements after it?
4. What happens to an object when it is removed from the list and nothing else refers to it?
5. In the simulator, which part uses polymorphism and which part uses an interface?
6. Why does the simulator use `firstAlive(...)` and not remove dead characters during the round?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A list whose elements are `GameCharacter` references; it can hold any subclass object (Key terms).
2. Removing shifts later elements left; going backward means no element still to be visited moves (Template code; Common mistakes).
3. It removes and returns the element, and elements after it move one position left (Complexity; Edge cases).
4. It becomes unreachable and Java frees its memory later; there is no manual delete (Key terms; Intuition).
5. `attack()` is dispatched by real class (polymorphism), and `Cleric` uses `Healer` (interface) (Worked example).
6. Dead characters stay in the list, which keeps the loops simple and avoids removing while looping (Worked example; Common mistakes).
