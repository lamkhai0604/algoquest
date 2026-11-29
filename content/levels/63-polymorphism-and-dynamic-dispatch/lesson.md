# Polymorphism and Dynamic Dispatch

## Learning objectives

- Use one superclass variable type to hold objects of many subclasses.
- Explain that the object's real class, not the variable's type, decides which overridden method runs.
- Explain that the variable's type decides which methods the compiler allows.
- Process a mixed array of objects in one loop.
- Use `instanceof` and a cast to reach a subclass-only method safely.

### Key terms

- **Polymorphism.** Many forms: code written for the superclass works on objects of any subclass, and each object responds in its own way.
- **Dynamic dispatch.** Choosing the method version at run time, from the real class of the object.
- **Static type.** The type written in the declaration, such as `GameCharacter c`. The compiler uses it to decide what you may call.
- **Dynamic type.** The real class of the object the variable refers to, such as `Warrior`. It decides which override runs.
- **Cast.** An explicit conversion written `(Archer) first`. It is checked when the program runs.
- **`ClassCastException`.** The error thrown when a cast asks for a class that the object does not belong to.
- **Heterogeneous collection.** A collection of different subclasses held through one superclass type, such as a party of mixed characters.
- **Substitution.** Any subclass object can be used where a superclass object is expected.

## Problem hook

A game loop must let every character in the party attack once. Without polymorphism the loop asks, for each character, "are you a warrior? an archer? a plain character?" and calls the matching method. Every new class adds another `if`, and the loop is edited again and again.

With polymorphism the loop says `c.attack()` for every `GameCharacter` and each object does the right thing. New subclasses need no change to the loop. The price is one rule to remember: the compiler checks the variable's type, and the run-time chooses by the object's class.

## Intuition

A manager says "everyone, present your report" to a mixed team. The designer shows a mock-up, the analyst shows a chart, the writer reads a page. The manager does not check who is who; each person knows how to present.

The manager can only ask for things that every employee understands. If the manager wants the designer's color palette, they must first make sure the person really is a designer. That is the cast with `instanceof`.

## When to use

- A loop or method must treat many kinds of objects the same way.
- You want to add a new subclass without editing the code that uses the superclass.
- You have a list or array whose elements are different subclasses.
- You can express the shared job as a method every subclass overrides.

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
        return 12;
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

    int aimedShot() {
        return 20;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter[] party = {
            new Warrior("Bron"),
            new Archer("Sera"),
            new GameCharacter("Rookie")
        };
        int total = 0;
        for (GameCharacter c : party) {
            System.out.println(c.name + " attacks for " + c.attack());
            total = total + c.attack();
        }
        System.out.println(total);
        GameCharacter first = party[1];
        if (first instanceof Archer) {
            Archer a = (Archer) first;
            System.out.println(a.aimedShot());
        }
    }
}
```

Output:

```text
Bron attacks for 12
Sera attacks for 9
Rookie attacks for 5
26
20
```

The array holds three objects of three classes through the type `GameCharacter`. For each element, `c.attack()` runs the version from the real class: 12, 9 and 5. `aimedShot()` exists only in `Archer`, so the compiler does not allow `first.aimedShot()` on a `GameCharacter` variable; the `instanceof` check and the cast make it safe.

## Complexity

A dynamic dispatch call costs about the same as a normal method call: the run-time looks up the method from the object's class in constant time. The loop below calls `attack()` twice per element, once to print and once to add to the total (a real program would store the value once), so processing `n` characters still takes time proportional to `n`.

The real gain is in the amount of code that changes. Adding a fourth kind of character means writing one class, and the loop stays as it is. Without polymorphism every loop in the game would need a new branch.

## Common mistakes

- Calling a subclass-only method through a superclass variable. The compiler rejects `first.aimedShot()` because the static type is `GameCharacter`.
- Casting without checking. `(Archer) party[0]` is a warrior, so the program throws a `ClassCastException`.
- Expecting the variable's type to choose the overridden method. The object's real class chooses it.
- Using many `instanceof` checks in a loop where an overridden method would do. That brings back the branching polymorphism removes.
- Forgetting that fields are not overridden the way methods are; keep behavior in methods.

## Edge cases

- An element that is `null` in the array makes `c.attack()` throw a `NullPointerException`.
- If `first` held `party[0]`, a warrior, then `first instanceof Archer` would be `false` and the cast block would be skipped.
- A plain `GameCharacter` in the array uses the base `attack()`: 5.
- An empty array makes the loop run zero times and the total stay `0`.

## Worked example

**Problem.** Trace the loop and the cast in the template.

| Element    | Real class      | `attack()` | Running total |
| ---------- | --------------- | ---------- | ------------- |
| `party[0]` | `Warrior`       | 12         | 12            |
| `party[1]` | `Archer`        | 9          | 21            |
| `party[2]` | `GameCharacter` | 5          | 26            |

The loop prints a line per character and then `26`. For the cast: `first = party[1]` holds an archer, so `first instanceof Archer` is `true`; the cast gives an `Archer` variable and `aimedShot()` returns 20.

**Answer.** `12`, `9`, `5`, then `26` and `20`. The loop never mentions a subclass; only the cast does, and only after the check.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is polymorphism, in one sentence?
2. What decides which `attack()` runs: the variable's type or the object's real class?
3. Why does the compiler reject `first.aimedShot()` when `first` is a `GameCharacter`?
4. What happens if you cast `party[0]` to `Archer`?
5. Why does adding a new subclass not require changing the loop?
6. When is an `instanceof` check followed by a cast justified?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Code written for the superclass works with any subclass object, and each object responds in its own way (Key terms).
2. The object's real class (Key terms; Worked example).
3. The static type decides what may be called, and `aimedShot()` does not exist in `GameCharacter` (Key terms; Common mistakes).
4. A `ClassCastException` is thrown at run time, because the object is a warrior (Key terms; Common mistakes).
5. The loop calls only the superclass method, which the new class overrides (Complexity).
6. When you need a subclass-only method and cannot express it as an override; check first, then cast (Intuition; Template code).
