# Constructors and `this`

## Learning objectives

- Write a constructor that gives a new object a valid starting state.
- Explain why a constructor has no return type and the same name as its class.
- Use `this` to tell a field apart from a parameter with the same name.
- Predict what happens when a constructor parameter shadows a field.
- Reject an invalid starting value inside the constructor, for example by storing `0` for a negative opening balance (the exercise at the end).

### Key terms

- **Constructor.** Special code that runs once when `new` builds an object. It has the class name and no return type, and its job is to set the starting state.
- **`this`.** A name that always refers to the object the code is running on. `this.balanceCents` is the field of that object.
- **Shadowing.** A parameter or local variable that has the same name as a field hides the field inside that block. Writing `balanceCents` then means the parameter.
- **Default constructor.** The parameterless constructor Java supplies only when you write no constructor; it calls the superclass constructor and does nothing else. Once you write one, it is gone.
- **Valid state.** A state that obeys the rules of the concept. A balance below zero is not valid for the examples in this course.
- **Parameter.** A variable in the header that receives a value from the caller. Here the opening balance.
- **Initialization.** Giving a field its first value. Constructors are the usual place for it.
- **Argument.** The value you pass when calling: in `new Account(2500)`, 2500 is the argument.

## Problem hook

A new bank account should never exist without a balance. In OOP 3 a field started at its default `0`, and the caller had to assign the real value on the next line. If someone forgets that line, the account is silently wrong.

A constructor fixes this by running at the moment of creation. It also hides one of the most common beginner bugs: a constructor whose parameter has the same name as the field. The program compiles, runs, and the balance stays `0`. This lesson shows the bug, predicts its result, and fixes it with `this`.

## Intuition

When a baby is born the hospital records the name and weight at once; nobody is allowed to leave the building as an unnamed record. A constructor is that registration step: the object cannot be used before it has run.

For `this`: when you say "my balance", the word "my" points at you and not at another person. Inside a method or constructor, `this` is the same word for the object that is running the code.

## When to use

- Every object must start with required values, such as an owner or an opening balance.
- You want to refuse or fix an invalid starting value in one place.
- Parameter names match field names and you must say which one you mean.
- You want to build objects with one line instead of create-then-assign.

## Template code

Both classes below take an opening balance. The first one has the shadowing bug.

```java
class BrokenAccount {
    long balanceCents;

    BrokenAccount(long balanceCents) {
        balanceCents = balanceCents;
    }
}

class Account {
    long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BrokenAccount broken = new BrokenAccount(2500);
        Account fixed = new Account(2500);
        System.out.println(broken.balanceCents);
        System.out.println(fixed.balanceCents);
    }
}
```

Output:

```text
0
2500
```

In `BrokenAccount`, `balanceCents = balanceCents;` assigns the parameter to itself, because the parameter hides the field. The field keeps its default `0`. In `Account`, `this.balanceCents` names the field and `balanceCents` names the parameter, so the value arrives.

## Complexity

A constructor runs once per `new`, in time proportional to the work inside it, which is normally a few assignments. There is no hidden cost to using `this`; it is only a name.

The cost of getting it wrong is silent. The compiler accepts self-assignment, so the only protection is to read the line as "which `balanceCents` is on each side?" and to print the field once during development.

## Common mistakes

- Writing `balanceCents = balanceCents;` and assuming the field changed. The parameter hides the field, so nothing changes.
- Giving a constructor a return type, such as `void Account()`. Then it is an ordinary method, and `new` does not call it.
- Defining one constructor with parameters and then calling `new Account()`. After you write a constructor, Java no longer supplies the empty one, so the call does not compile.
- Setting only some fields. The rest stay at defaults, which may not be valid.
- Putting `this` in front of every name by habit. It is required only when a name is shadowed; elsewhere it is optional.

## Edge cases

- A negative opening balance: the constructor can store `0` instead (a rule in one place).
- A `String` parameter that is `null`: the constructor receives it as is; later lessons add checks.
- Two constructors with different parameters are allowed; each `new` picks the one that matches.
- `this` cannot be used in a `static` method, because there is no object running it (OOP 7).

## Worked example

**Problem.** Predict the output of the template program before running it.

1. `new BrokenAccount(2500)` builds an object; its field `balanceCents` starts at the default `0`.
2. The constructor runs. The right side `balanceCents` is the parameter (2500). The left side is also the parameter, because it hides the field. The field is untouched.
3. `new Account(2500)` builds another object; `this.balanceCents = balanceCents;` stores the parameter in the field.
4. The first `println` reads the broken object's field: `0`. The second reads the fixed one: `2500`.

**Answer.** `0` and then `2500`. The fix is to write `this.` in front of the field.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the job of a constructor, and when does it run?
2. Why does a constructor have no return type?
3. In `BrokenAccount`, what does `balanceCents = balanceCents;` assign to what?
4. What does `this` refer to inside a constructor?
5. If you write `Account(long balanceCents)` and then call `new Account()`, what happens, and why?
6. How would you make the constructor store `0` when the opening balance is negative?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. It sets the starting state, and it runs once when `new` builds the object (Key terms).
2. Its name is the class name and `new` calls it; a return type would turn it into an ordinary method (Common mistakes).
3. It assigns the parameter to itself, because the parameter hides the field, so the field keeps `0` (Template code; Worked example).
4. The object that is being built (Key terms).
5. It does not compile, because writing any constructor removes the default empty one (Common mistakes).
6. Use a condition: `this.balanceCents = balanceCents < 0 ? 0 : balanceCents;` (Edge cases).
