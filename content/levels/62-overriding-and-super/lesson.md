# Overriding and `super`

## Learning objectives

- Override an inherited method so a subclass changes how it behaves.
- Use `@Override` so the compiler checks that a method really overrides.
- Call the superclass version with `super.method()` and add to it.
- Tell overriding (same signature in a subclass) from overloading (same name, different parameters).
- Predict the result of calling an overridden method on different object types.

### Key terms

- **Overriding.** A subclass declares a method with the same name and parameters as an inherited one, so objects of the subclass use the new version.
- **`@Override`.** An annotation that asks the compiler to check that the method overrides something. A typo then becomes a compile error.
- **`super.method()`.** Calls the superclass version of a method from inside the subclass.
- **Signature.** The method name and the types of its parameters. Overriding needs the same signature.
- **Overloading.** Several methods with the same name and different parameters in one class. It is a different idea from overriding.
- **Base behavior.** What the superclass method does by default, which a subclass may keep, extend or replace.
- **Extend a method.** Override it and call `super.method()` to keep the base behavior and add to it.
- **Replace a method.** Override it without calling `super`, so only the new behavior runs.

## Problem hook

A base `GameCharacter` attacks for 5. A warrior should attack harder, an archer should attack in a completely different way. Copying `attack` into each class and renaming it would break the rest of the game, which calls `attack()` and does not care about the kind of character.

Overriding lets a subclass keep the same method name and supply its own behavior. A single typo, however, silently creates a different method and the base version keeps running; `@Override` is the habit that prevents that.

## Intuition

A franchise has a standard way to make coffee. One store adds a syrup step after the standard steps; another store throws out the standard steps and uses its own machine. Both still "make coffee" for the customer.

Extending is "do the standard steps, then more": `super.attack() + 7`. Replacing is "do it my way": `return 9`. The caller asks for the same thing in both cases.

## When to use

- A subclass must do the same job as the superclass in a different way.
- A subclass needs the base behavior plus something extra.
- You want callers to use one method name for every kind of object.
- You want the compiler to catch a misspelled or mismatched method name (use `@Override`).

## Template code

```java
class GameCharacter {
    String name;

    GameCharacter(String name) {
        this.name = name;
    }

    int attack() {
        return 5;
    }
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name);
    }

    @Override
    int attack() {
        return super.attack() + 7;
    }
}

class Archer extends GameCharacter {
    Archer(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 9;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter base = new GameCharacter("Rookie");
        Warrior warrior = new Warrior("Bron");
        Archer archer = new Archer("Sera");
        System.out.println(base.attack());
        System.out.println(warrior.attack());
        System.out.println(archer.attack());
    }
}
```

Output:

```text
5
12
9
```

`Warrior.attack()` extends the base: it calls `super.attack()` (5) and adds 7, giving 12. `Archer.attack()` replaces the base and returns 9. The base object still returns 5. `@Override` makes the compiler check that each method really overrides one.

## Complexity

Calling an overridden method costs the same as any method call. Java picks the version at run time from the object's real class, which takes constant time.

The cost is understanding. To know what `attack()` does for a `Warrior`, a reader follows it into the subclass and, through `super`, back into the base. Keep each override small, and say in a comment when a method intentionally replaces the base instead of extending it.

## Common mistakes

- Leaving out `@Override`. A typo such as `Attack()` or a different parameter type creates a new method, and the base version still runs.
- Confusing overloading with overriding. `attack(int boost)` next to `attack()` is a different method, not an override.
- Forgetting `super.attack()` when the base behavior should be kept. The base logic is silently lost.
- Calling `super.attack()` and also repeating the base logic, which then runs twice.
- Changing what an override means, so that callers get a surprising result. A subclass should keep the promise of the superclass method.

## Edge cases

- Calling `super.attack()` in a subclass whose parent did not override it reaches the next class up the chain.
- An override may return a more specific type than the base method in some cases; this course keeps the same return type.
- A `private` method is not inherited, so it cannot be overridden.
- The base object itself is unaffected: `base.attack()` is still 5 after subclasses override it.

## Worked example

**Problem.** Predict the output of the template program and decide which overrides extend and which replace.

1. `base.attack()`: the object is a plain `GameCharacter`, so the base method runs: `5`.
2. `warrior.attack()`: the override runs `super.attack()`, which returns 5, then adds 7: `12`. This extends the base.
3. `archer.attack()`: the override returns 9 without calling `super`. This replaces the base: `9`.

**Answer.** `5`, `12`, `9`. Extending keeps the base result as a part; replacing ignores it. In both cases the caller wrote the same call, `attack()`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does it mean to override a method?
2. What does `@Override` protect you from?
3. In `Warrior.attack()`, what does `super.attack()` return and why is it added to 7?
4. What is the difference between extending and replacing a method?
5. How is `attack(int boost)` next to `attack()` different from an override?
6. If a subclass should keep the base behavior but you forget `super`, what happens?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A subclass supplies its own version of an inherited method with the same signature (Key terms).
2. A typo or a different parameter list that would silently create a new method; it becomes a compile error (Key terms; Common mistakes).
3. 5, the base result; the warrior adds 7 to it, which gives 12 (Worked example).
4. Extending calls `super.method()` and adds to it; replacing does not call the base (Key terms; Worked example).
5. It has a different parameter list, so it is overloading, a separate method (Key terms).
6. The base behavior is lost without any error (Common mistakes).
