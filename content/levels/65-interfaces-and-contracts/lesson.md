# Interfaces and Contracts

## Learning objectives

- Declare an `interface` as a contract of method signatures (the form used in this course; Java also allows default methods, which are not covered here).
- Implement one or more interfaces in a class with `implements`.
- Use an interface type for a variable, an array or a parameter.
- Explain why a class can implement many interfaces but extend only one class.
- Choose between an interface and an abstract class.

### Key terms

- **Interface.** A named list of method signatures that a class promises to provide. In this course it contains only signatures; it never holds instance fields.
- **`implements`.** The keyword a class uses to promise that it provides every method of an interface.
- **Contract.** What callers may rely on: the method names, parameters and meaning. The interface states it; the class fulfills it.
- **Implementation.** The class code that gives each interface method its body.
- **Interface type.** Using an interface name as a variable type, such as `Healer h`. The variable can hold any object whose class implements it.
- **Capability.** A thing an object can do, such as heal or fly. Interfaces are a good way to name capabilities.
- **Multiple interfaces.** A class may implement several interfaces: `implements Flyer, Healer`.
- **`public`.** The abstract interface methods used here are public, so a class must declare the implementing method `public`.

## Problem hook

Some characters can heal: a cleric, and also a griffin that restores a little health. They are not related by IS-A, and the griffin already extends something else. The game wants one loop: "every healer heals the wounded hero", whatever the healer is.

An interface expresses this. `Healer` says "there is a method `heal(target)`", and any class can promise it. The loop works with the type `Healer` and knows nothing else about the object.

## Intuition

A power socket is a contract: two holes of a given shape and voltage. Any device with the right plug works, whether it is a lamp or a phone charger. The socket does not care what the device is; the device does not care which wall.

The interface is the socket's shape. The classes are the devices. A device that needs two kinds of power has two plugs: a class that implements two interfaces.

## When to use

- Unrelated classes must support the same operation (heal, fly, save).
- A class already has a superclass and needs one more role.
- You want code that depends on what an object can do and not on what it is.
- You want a clear, small contract that is easy to replace in tests (OOP 20).

## Template code

```java
interface Healer {
    int heal(GameCharacter target);
}

interface Flyer {
    String altitude();
}

abstract class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }
}

class Cleric extends GameCharacter implements Healer {
    Cleric(String name) {
        super(name, 80);
    }

    @Override
    public int heal(GameCharacter target) {
        target.health = target.health + 25;
        return target.health;
    }
}

class Griffin extends GameCharacter implements Flyer, Healer {
    Griffin(String name) {
        super(name, 100);
    }

    @Override
    public String altitude() {
        return "high";
    }

    @Override
    public int heal(GameCharacter target) {
        target.health = target.health + 5;
        return target.health;
    }
}

public class Main {
    public static void main(String[] args) {
        Cleric cleric = new Cleric("Mira");
        Griffin griffin = new Griffin("Aero");
        Healer[] healers = { cleric, griffin };
        GameCharacter hurt = new Cleric("Tom");
        hurt.health = 10;
        for (Healer h : healers) {
            System.out.println(h.heal(hurt));
        }
        Flyer f = griffin;
        System.out.println(f.altitude());
    }
}
```

Output:

```text
35
40
high
```

`Cleric` and `Griffin` both implement `Healer`, so they fit in the array `Healer[]`. The loop calls `h.heal(hurt)` and each object runs its own method: the cleric adds 25 (10 to 35), the griffin adds 5 (35 to 40). `Griffin` also implements `Flyer`; through a `Flyer` variable only `altitude()` is available.

## Complexity

Calls through an interface type are dispatched at run time like overridden methods, in constant time. Implementing several interfaces costs nothing extra.

The cost is in design: an interface is a promise that is hard to change after many classes implement it, because every implementation must change too. Keep interfaces small and about one capability, and name them for what a caller needs.

## Common mistakes

- Forgetting `public` on the implementing method. The interface methods used here are public, and the class cannot make them less visible, so the code does not compile.
- Trying to put instance fields in an interface. It declares behavior, not state.
- Implementing only some of the interface methods in a concrete class. A concrete class must provide all of them, either itself or through a superclass; an abstract class may leave some for its subclasses.
- Making one large interface for everything. Callers then depend on methods they never use.
- Using an interface when an abstract class with shared state would remove duplicate code.

## Edge cases

- A class may implement an interface and also extend a class: `Cleric extends GameCharacter implements Healer`.
- A variable of an interface type can be `null`; calling through it throws a `NullPointerException`.
- `healers[1] instanceof Flyer` is `true` for a griffin, because the object's class implements both.
- An interface may extend other interfaces.

## Worked example

**Problem.** Trace the heal loop in the template.

1. `hurt` is a `Cleric` named Tom with `health = 10`.
2. First element: `cleric.heal(hurt)` adds 25, so health is 35 and the method returns 35.
3. Second element: `griffin.heal(hurt)` adds 5, so health is 40 and the method returns 40.
4. `Flyer f = griffin;` is allowed because the griffin implements `Flyer`; `f.altitude()` returns `high`.

**Answer.** `35`, `40`, `high`. The loop used only the type `Healer`; the griffin's second role (`Flyer`) was used through a different variable.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does an interface contain, and what does it not contain?
2. What does a class promise when it writes `implements Healer`?
3. Why can a class implement several interfaces but extend only one class?
4. Why must `heal` be declared `public` in `Cleric`?
5. In the template, why can `Cleric` and `Griffin` share one array?
6. When would you choose an abstract class instead of an interface?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Method signatures (a contract), no instance fields and no object state (Key terms; Common mistakes).
2. That it provides a body for every method of the interface (Key terms).
3. Extending a class inherits state and code, which would conflict between two parents; an interface only promises behavior (Key terms; Intuition).
4. Interface methods are public and an implementation cannot be less visible (Key terms; Common mistakes).
5. Both implement `Healer`, and the array type is `Healer` (Template code).
6. When the base has shared state or finished code, or a fixed order of steps (Complexity; abstract classes lesson).
