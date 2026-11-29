# Inheritance and the IS-A Relationship

## Learning objectives

- Write a subclass with `extends` that reuses the fields and methods of a superclass.
- Call the superclass constructor with `super(...)` and say why it comes first.
- Apply the IS-A test to decide whether inheritance fits.
- Assign a subclass object to a superclass variable and predict what can be used through it.
- Use `instanceof` to ask what kind of object a reference holds.

### Key terms

- **Inheritance.** A class gets the fields and methods of another class and adds its own. In Java the keyword is `extends`.
- **Superclass.** The class being extended, also called the parent class. Here `GameCharacter`.
- **Subclass.** The class that extends another, also called the child class. Here `Warrior` and `Mage`.
- **IS-A.** The test for inheritance: a `Warrior` is a `GameCharacter`. If the sentence is false, inheritance is the wrong tool.
- **`super(...)`.** A call to the superclass constructor. It must be the first statement of the subclass constructor.
- **Upcast.** Storing a subclass object in a variable of the superclass type, such as `GameCharacter c = w;`. It needs no cast.
- **`instanceof`.** An operator that is `true` when the object a reference holds is of the given class or a subclass of it.
- **Single inheritance.** A Java class extends at most one class.

## Problem hook

A role-playing game has warriors and mages. Both have a name and health points, and both can describe themselves. Copying those fields and the `describe` method into two classes works until the game adds a rule, for example that names are shown in capitals; now every copy must be found and changed, and one is forgotten.

Inheritance lets the shared part live once in `GameCharacter`. Each subclass adds only what is special: armor for a warrior, mana for a mage. This lesson also fixes when not to use it, because inheritance is the most overused tool in OOP.

## Intuition

A family recipe book has a base recipe for bread. Rye bread and sweet bread say "make the base bread, but add seeds" or "add sugar". They do not rewrite the base. If the base changes, both inherit the change.

The test is a sentence: "a rye bread is a bread". If a sentence such as "a wheel is a car" sounds wrong, then a wheel should not extend a car; a car has wheels, which is HAS-A, or object composition (OOP 13).

## When to use

- Two or more classes share fields and behavior and the sentence "X is a Y" is true.
- You want code that works on the general type (any `GameCharacter`) to work on every specific type.
- The shared part is stable: it is unlikely to change in ways that break some subclass.
- You need to reuse a class and add a few fields or methods without editing the original.

## Template code

```java
class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    String describe() {
        return name + " (" + health + " hp)";
    }
}

class Warrior extends GameCharacter {
    int armor;

    Warrior(String name, int health, int armor) {
        super(name, health);
        this.armor = armor;
    }
}

class Mage extends GameCharacter {
    int mana;

    Mage(String name, int health, int mana) {
        super(name, health);
        this.mana = mana;
    }
}

public class Main {
    public static void main(String[] args) {
        Warrior w = new Warrior("Bron", 120, 8);
        Mage m = new Mage("Ilyra", 70, 50);
        System.out.println(w.describe());
        System.out.println(m.describe());
        System.out.println(w.armor + " " + m.mana);
        GameCharacter c = w;
        System.out.println(c.name);
        System.out.println(w instanceof GameCharacter);
        System.out.println(c instanceof Mage);
    }
}
```

Output:

```text
Bron (120 hp)
Ilyra (70 hp)
8 50
Bron
true
false
```

`Warrior` and `Mage` get `name`, `health` and `describe()` without repeating them. Each constructor starts with `super(name, health)`, which runs the `GameCharacter` constructor, and then sets its own field. `GameCharacter c = w;` is allowed because a warrior is a character; through `c` only the `GameCharacter` members can be used.

## Complexity

Inheritance adds no run-time cost worth measuring: a `Warrior` object is one object holding the inherited fields and its own. Calling an inherited method is as fast as calling one declared in the class itself.

The cost is coupling. A subclass depends on the details of its superclass, so a change in `GameCharacter` can affect every subclass. Deep chains (A extends B extends C extends D) are hard to read because the reader must open every level to see what an object can do. Prefer shallow hierarchies.

## Common mistakes

- Using `extends` only to reuse code when the IS-A sentence is false, for example making `Stack` extend `ArrayList`. The subclass then exposes operations that break its own rules.
- Leaving out the `super(...)` call when the superclass has no constructor without parameters. The subclass does not compile.
- Putting `super(...)` after other statements. It must be first.
- Expecting to use `w.armor` through a `GameCharacter` variable. Through a superclass variable only superclass members are available.
- Building long hierarchies for every small difference. A field or a parameter is often enough.

## Edge cases

- A subclass with no new fields is allowed and still useful once methods are overridden (OOP 9).
- `c instanceof Mage` is `false` when `c` holds a warrior, and `true` for a `Mage`.
- `instanceof` is `false` for `null`, so it is safe to use before a cast.
- A class can extend only one class; for several roles use interfaces (OOP 12).

## Worked example

**Problem.** Decide whether each pair should use inheritance, then trace the template program.

1. A `Warrior` is a `GameCharacter`: true, so `extends` fits.
2. A `Sword` is a `GameCharacter`: false. A character has a sword, which is HAS-A (object composition).
3. `new Warrior("Bron", 120, 8)` runs `super("Bron", 120)` first, so `name` and `health` are set, then `armor` is set to 8.
4. `w.describe()` is inherited and prints `Bron (120 hp)`; `m.describe()` prints `Ilyra (70 hp)`.
5. `GameCharacter c = w;` makes a second reference to the warrior. `c.name` is `Bron`.
6. `c instanceof Mage` is `false`, because the object is a warrior.

**Answer.** The program prints the six lines in the template. Inheritance fits when the IS-A sentence is true and the shared part is stable.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does `extends` give a subclass?
2. State the IS-A test and apply it to `Warrior` and `GameCharacter`.
3. Why must `super(name, health)` be the first statement of the `Warrior` constructor?
4. After `GameCharacter c = w;`, can you write `c.armor`? Why or why not?
5. What is the value of `c instanceof Mage` when `c` holds a warrior?
6. Give one reason why a long inheritance chain is a problem.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. The fields and methods of the superclass, which it can use as its own and extend (Key terms).
2. "A Warrior is a GameCharacter" is true, so inheritance fits (Intuition; Worked example).
3. The superclass part of the object must be built first, and Java requires the call to be the first statement (Key terms; Common mistakes).
4. No: through a `GameCharacter` variable only `GameCharacter` members are available, and `armor` belongs to `Warrior` (Common mistakes).
5. `false`, because the object is a `Warrior` (Edge cases; Worked example).
6. A reader must open every level to know what an object can do, and a change high in the chain can break many classes (Complexity).
