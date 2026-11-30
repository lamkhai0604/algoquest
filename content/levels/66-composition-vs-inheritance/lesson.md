# Composition vs Inheritance

## Learning objectives

- Distinguish IS-A (inheritance) from HAS-A (composition).
- Give a character a `Weapon` field instead of making a subclass for each weapon.
- Change an object's behavior while the program runs by replacing the part it holds.
- Explain why deep inheritance trees become fragile.
- Apply the rule of thumb "prefer composition" without treating it as a law.

### Key terms

- **Composition.** One object holds another object as a field and uses it to do part of its job. A character has a weapon. In this lesson the word has this broad meaning, often called object composition or delegation; the stricter UML meaning, where a whole exclusively owns its parts, comes in OOP 15.
- **HAS-A.** The test for composition: a character has a weapon.
- **Delegation.** Passing a request to the held object: `attack()` calls `weapon.damage()`.
- **Strategy by field.** Choosing behavior by which object a field holds. It can change while the program runs.
- **Fragile base class.** A superclass change that breaks subclasses in ways the author did not expect.
- **Class explosion.** Creating many subclasses for every combination of traits, such as `SwordWarrior`, `BowWarrior`, `SwordMage`.
- **Prefer composition.** A guideline: reach for HAS-A first and use inheritance when IS-A is clearly true and stable.
- **Dependency on an interface.** Holding a `Weapon` interface and not a concrete `Sword`, so any weapon fits.

## Problem hook

The game wants warriors and mages who may carry a sword or a bow, and the weapon can be swapped in the middle of a fight. With inheritance, every combination becomes a class: `SwordWarrior`, `BowWarrior`, `SwordMage`, `BowMage`. Swapping a weapon would mean replacing the object by an object of another class, and each new weapon adds one more class for every kind of character.

Composition solves this with one `GameCharacter` class and a field of the interface type `Weapon`. A weapon is just another object, so it can be replaced with one assignment.

## Intuition

A person uses a tool; they are not a kind of tool. A carpenter has a hammer today and a saw tomorrow. If we modelled carpenters by inheritance we would need a "HammerCarpenter" and a "SawCarpenter", and changing tools would mean becoming another person.

A field that holds a part, such as `Weapon weapon`, is a socket: the character does not care which tool is plugged in, only that it offers `damage()`.

## When to use

- The relationship reads "has a" or "uses a" and not "is a".
- Behavior must change while the program runs.
- Combinations of traits would create many subclasses.
- The part could be shared or tested separately from the whole.

## Template code

```java
interface Weapon {
    int damage();
}

class Sword implements Weapon {
    public int damage() {
        return 10;
    }
}

class Bow implements Weapon {
    public int damage() {
        return 7;
    }
}

class GameCharacter {
    String name;
    Weapon weapon;

    GameCharacter(String name, Weapon weapon) {
        this.name = name;
        this.weapon = weapon;
    }

    int attack() {
        return weapon.damage();
    }

    void equip(Weapon weapon) {
        this.weapon = weapon;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter hero = new GameCharacter("Bron", new Sword());
        System.out.println(hero.attack());
        hero.equip(new Bow());
        System.out.println(hero.attack());
    }
}
```

Output:

```text
10
7
```

`GameCharacter` is one class with a `Weapon` field. `attack()` delegates to the held weapon: `weapon.damage()`. `equip(new Bow())` replaces the field, so the same character attacks for 7 afterwards. `Sword` and `Bow` are two small classes that implement the `Weapon` interface from OOP 12.

## Complexity

Delegation adds one extra method call, which is negligible. Composition costs a few lines more than inheritance: the field, the constructor parameter and the forwarding method.

What it buys is flexibility. With `n` classes and `m` weapons, inheritance can need up to `n × m` classes; composition needs `n + m`. It also keeps the parts replaceable: a test can pass a fake weapon.

## Common mistakes

- Using inheritance because it saves typing when the IS-A sentence is false.
- Holding a concrete class (`Sword weapon`) when an interface (`Weapon weapon`) would allow any weapon.
- Forgetting to give the field a value. A `null` weapon makes `attack()` throw a `NullPointerException`.
- Exposing the held object so that outside code changes it behind the owner's back.
- Treating "prefer composition" as "never inherit". A stable IS-A with shared state is a fine use of inheritance.

## Edge cases

- `equip(null)` stores `null`; the next `attack()` throws. A real class would reject `null` (OOP 5).
- Two characters may hold the same weapon object, and a change to it is seen by both (aliasing, OOP 6).
- A weapon may itself hold other objects, such as an enchantment.
- The same `Weapon` field works for warriors, mages and monsters without new subclasses.

## Worked example

**Problem.** Count the classes needed for 3 character kinds and 4 weapons, with and without composition.

1. Inheritance: one class per combination, 3 × 4 = 12 classes, and a new weapon adds 3 more.
2. Composition: 3 character classes (or one class) plus 4 weapon classes = 7 classes, and a new weapon adds 1.
3. Trace the template: hero starts with `Sword`, so `attack()` returns `weapon.damage()` = 10.
4. `equip(new Bow())` assigns a new object to the field. The next `attack()` returns 7.

**Answer.** Composition: 7 classes against 12, and the weapon can change at run time. Output `10` then `7`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the difference between IS-A and HAS-A?
2. Why does `attack()` in the template return different values before and after `equip`?
3. Why is the field type `Weapon` and not `Sword`?
4. How many classes does inheritance need for 3 characters and 4 weapons, and how many does composition need?
5. What is a fragile base class?
6. Name one situation where inheritance is still the right choice.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. IS-A: a Warrior is a GameCharacter (inheritance). HAS-A: a character has a weapon (composition) (Key terms).
2. The field holds a different object, and `attack()` delegates to whichever object it holds (Worked example).
3. So that any class implementing `Weapon` can be used (Key terms; Common mistakes).
4. 12 classes with inheritance and 7 with composition (Worked example).
5. A superclass change that breaks subclasses in ways its author did not expect (Key terms).
6. When IS-A is clearly true, the shared part is stable and subclasses share state and code (Common mistakes; OOP 8).
