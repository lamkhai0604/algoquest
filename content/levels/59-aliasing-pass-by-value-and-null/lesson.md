# Aliasing, Pass-by-Value, and null

## Learning objectives

- Explain that a reference variable holds a way to find an object and that two variables can refer to the same object.
- Predict changes seen through an alias.
- State that Java passes arguments by value and that, for an object argument, the value copied is the reference.
- Tell changing an object through a parameter apart from reassigning the parameter.
- Use `.equals()` and not `==` to compare the contents of two strings, and recognize a `NullPointerException`.

### Key terms

- **Aliasing.** Two reference variables refer to the same object. A change made through one is visible through the other.
- **Pass-by-value.** Java passes arguments by value: the method receives a copy of the argument's value. For an object argument, the value copied is the reference, so the method can reach the same object.
- **Reassignment.** Making a variable refer to a different object. Reassigning a parameter inside a method does not change the caller's variable.
- **`null`.** The value of a reference that refers to no object. Using an instance field or method through `null` fails.
- **`NullPointerException`.** The error Java raises when you use an instance member through a `null` reference.
- **`==` on references.** Asks whether two variables refer to the same object, not whether the contents are equal.
- **`.equals()`.** Asks whether two objects are equal under their class's own rule. For `String` it compares the characters; the default `Object` version tests identity, so a class has to define its own rule.
- **Immutable.** An object whose content cannot change after it is built. `String` is immutable.

## Problem hook

Two people share one bank account, so a deposit by one must be visible to the other. In code, `Account b = a;` seems to make a copy, but it does not: both names refer to one object. Teams lose hours to bugs where a method "changes" something it was meant to leave alone, or fails to change what it was meant to change.

This lesson gives exact rules for three situations: aliases, arguments passed to methods, and `null`. A fourth situation, comparing strings, produces a similar surprise.

## Intuition

A reference is like a house key. Copying the key does not copy the house. Two keys open the same door, and a change made inside is seen by both holders. A method that receives a key can walk into the house and move the furniture, but if it throws its own copy of the key away and picks up another house's key, the original owner's key is unchanged.

A `null` reference is an empty hand: there is no key, so there is nothing to open.

## When to use

- You pass an object to a method and need to know whether the method can change it (it can, through the reference).
- Two variables must stay in sync because they stand for one thing.
- You must decide whether to compare two objects with `==` or `.equals()`.
- A program fails with a `NullPointerException` and you must find the variable that held no object.

## Template code

```java
class Account {
    long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}

public class Main {
    static void clear(Account acct) {
        acct.balanceCents = 0;
    }

    static void swapIn(Account acct) {
        acct = new Account(999);
    }

    public static void main(String[] args) {
        Account a = new Account(500);
        Account b = a;
        b.balanceCents = 700;
        System.out.println(a.balanceCents);
        swapIn(a);
        System.out.println(a.balanceCents);
        clear(a);
        System.out.println(b.balanceCents);
        String s1 = new String("hi");
        String s2 = new String("hi");
        System.out.println(s1 == s2);
        System.out.println(s1.equals(s2));
        Account none = null;
        try {
            none.balanceCents = 1;
        } catch (NullPointerException e) {
            System.out.println("NullPointerException");
        }
    }
}
```

Output:

```text
700
700
0
false
true
NullPointerException
```

`b = a` copies the reference, so `b.balanceCents = 700` is seen through `a`. `swapIn` reassigns its own copy of the reference, so the caller's `a` still refers to the old object. `clear` uses the copied reference to change the same object, so `b` sees `0`. `==` on two separate strings is `false`, `.equals()` is `true`, and using a field through `null` throws.

## Complexity

Copying a reference takes constant time whatever the size of the object, because only the reference is copied. That is why passing a large object to a method is cheap.

The cost is mental: to know the result you must follow which variables refer to which object. Draw one box per object and one arrow per variable, and redraw the arrows after each statement.

## Common mistakes

- Believing `Account b = a;` makes a copy. It makes a second name for the same object.
- Believing Java passes objects by reference. It passes the reference by value: reassigning the parameter does not change the caller's variable.
- Comparing strings with `==`. It tests identity, so two equal strings can give `false`; use `.equals()`.
- Using a variable that may be `null` without checking. An uncaught `NullPointerException` ends the program.
- Thinking a method that receives an object cannot change it. It can, through the copied reference.

## Edge cases

- Both variables `null`: `a == b` is `true`, but `a.equals(b)` throws, because `a` has no object.
- A string literal such as `"hi"` may be shared, so `==` can be `true` for literals and `false` for `new String("hi")`; never rely on it.
- Passing `null` to a method: the method receives `null`, and using it fails.
- Reassigning a parameter and then using it: the method sees the new object, the caller does not.

## Worked example

**Problem.** Trace the first part of the template program.

1. `Account a = new Account(500);` builds object A (500). `a` refers to A.
2. `Account b = a;` copies the reference. `b` refers to A too.
3. `b.balanceCents = 700;` changes A. `println(a.balanceCents)` prints `700`.
4. `swapIn(a)` copies the reference into `acct`. The line `acct = new Account(999)` makes `acct` refer to a new object B. `a` still refers to A, so the next `println` prints `700`.
5. `clear(a)` sets A's balance to `0` through the copied reference. `println(b.balanceCents)` prints `0`.

**Answer.** `700`, `700`, `0`. A method can change the object it receives, but it cannot make the caller's variable refer to a different object.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does `Account b = a;` do?
2. If `b.balanceCents = 700;` runs, what does `a.balanceCents` show, and why?
3. Java passes arguments by value. What is the value that is copied when the argument is an object?
4. Why does `swapIn(a)` not change what `a` refers to, while `clear(a)` does change the balance?
5. Why can `new String("hi") == new String("hi")` be `false`, and what should you use instead?
6. What happens when you write `none.balanceCents = 1;` and `none` is `null`?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. It copies the reference, so both variables refer to the same object (Key terms).
2. 700, because there is only one object (Worked example).
3. The reference to the object (Key terms; Template code).
4. `swapIn` reassigns its own copy of the reference; `clear` uses the copy to change the shared object (Worked example).
5. `==` tests whether the two variables refer to the same object, and these are two objects; use `.equals()` (Key terms).
6. A `NullPointerException` is thrown, because there is no object to use (Key terms).
