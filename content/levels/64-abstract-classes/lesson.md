# Abstract Classes

## Learning objectives

- Declare an `abstract` class and an `abstract` method.
- Explain why an abstract class cannot be instantiated.
- Write a concrete subclass that implements every abstract method.
- Use an abstract class to share state and a fixed step order while subclasses supply one step.
- Choose between an abstract class and an ordinary class for a base type.

### Key terms

- **Abstract class.** A class marked `abstract`. It describes a general idea and cannot be built with `new`.
- **Abstract method.** A method with a signature and no body, written `abstract int attack();`. Subclasses must supply the body.
- **Concrete class.** A class that can be built with `new`. It must implement every abstract method it inherits.
- **Template method.** A method in the abstract class that fixes the order of steps and calls abstract methods for the steps that differ. `report()` is one.
- **Shared state.** Fields kept in the abstract class and used by every subclass, such as `name`.
- **Contract.** The promise that every subclass has an `attack()`, even though the base cannot say how.
- **Partial implementation.** An abstract class may contain finished methods and unfinished ones.
- **Instantiate.** To build an object with `new`. An abstract class cannot be instantiated.

## Problem hook

In OOP 9 the base `GameCharacter.attack()` returned 5. But what is the attack of a "general character"? There is no such creature in the game; the number 5 was only a placeholder, and a programmer who forgot to override it got a strange character that attacks for 5.

An abstract class says it plainly: the base has no attack, every real character must define one, and nobody may create a plain `GameCharacter`. The compiler enforces both rules, so a missing `attack()` becomes a compile error and not a surprise in the middle of a game.

## Intuition

"Vehicle" is an idea. Nobody parks a "vehicle"; people park cars, bikes and trucks. A vehicle form on a rental site has fields all vehicles share (plate number, daily price) and a blank that each kind must fill (how to compute the insurance).

An abstract class is that form with a blank: the shared parts are filled in, the blank is marked, and the form cannot be used until a specific kind fills the blank.

## When to use

- The base type is an idea with no complete behavior of its own.
- Subclasses share fields and some finished methods, and differ in a few steps.
- You want the compiler to force every subclass to supply a method.
- You want one fixed order of steps (the template method) with a few steps left open.

## Template code

```java
abstract class GameCharacter {
    String name;

    GameCharacter(String name) {
        this.name = name;
    }

    abstract int attack();

    String report() {
        return name + " hits for " + attack();
    }
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 12;
    }
}

class Mage extends GameCharacter {
    Mage(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 15;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter[] party = { new Warrior("Bron"), new Mage("Ilyra") };
        for (GameCharacter c : party) {
            System.out.println(c.report());
        }
    }
}
```

Output:

```text
Bron hits for 12
Ilyra hits for 15
```

`GameCharacter` is `abstract`, so `new GameCharacter("X")` does not compile. `attack()` has no body; `Warrior` and `Mage` must override it. The finished method `report()` is written once in the base and calls `attack()`, which runs the subclass version.

## Complexity

An abstract class has no run-time cost beyond an ordinary class; calls to its abstract methods are dispatched at run time exactly as in OOP 10. The benefit is at compile time: a subclass that forgets an abstract method is rejected by the compiler.

It does bring one limit: a class can extend only one class, so using the single inheritance slot for a base that only declares behavior wastes it. When the base has no shared state or finished code, an interface (OOP 12) is usually better.

## Common mistakes

- Trying `new GameCharacter("X")`. The compiler rejects it because the class is abstract.
- Leaving an abstract method unimplemented in a concrete subclass. The subclass does not compile unless it is also marked `abstract`.
- Giving an abstract method a body, or a normal method no body. In the code of this course only abstract methods omit the body (native methods are a rare exception).
- Making a class abstract when it has real default behavior that makes sense by itself.
- Forgetting that the abstract class constructor still runs, through `super(name)`, when a subclass object is built.

## Edge cases

- An abstract class may have no abstract methods; it is then only a base that cannot be instantiated.
- A variable of the abstract type is allowed and can hold any concrete subclass: `GameCharacter c = new Warrior("Bron");`.
- An abstract subclass may leave some inherited abstract methods for its own subclasses.
- An abstract class can have fields, constructors and finished methods.

## Worked example

**Problem.** Trace what `report()` does for each character in the template.

1. The array holds a `Warrior` and a `Mage` through the abstract type `GameCharacter`.
2. For the warrior, `c.report()` runs the finished method in the base: `name + " hits for " + attack()`. `name` is `Bron`.
3. Inside `report()`, `attack()` is dispatched to the real class: `Warrior.attack()`, which is 12.
4. For the mage the same text runs with `Ilyra` and `Mage.attack()`, 15.

**Answer.** `Bron hits for 12` and `Ilyra hits for 15`. The order of steps (name, text, attack) is fixed once in the abstract class; each subclass supplies only the number.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What can you not do with an abstract class?
2. What is an abstract method, and what must a concrete subclass do about it?
3. Why does the line `new GameCharacter("X")` not compile?
4. What does `report()` do, and why is it a template method?
5. When would an interface be a better choice than an abstract class?
6. Can a variable of the abstract type hold a `Warrior`? Explain.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Build it with `new` (Key terms).
2. A method with no body; the subclass must implement it or be abstract itself (Key terms; Common mistakes).
3. The class is abstract, so it cannot be instantiated (Template code).
4. It fixes the order of steps in the base and calls the abstract `attack()` that each subclass supplies (Key terms; Worked example).
5. When the base has no shared state or finished code and only declares behavior (Complexity).
6. Yes. A variable of the abstract type can refer to any concrete subclass object (Edge cases).
