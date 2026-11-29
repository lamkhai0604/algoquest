# Fields, Methods, and State

## Learning objectives

- Tell fields (data) apart from methods (behavior) in a class.
- Trace how a method changes the fields of the object it is called on.
- Explain why two objects of the same class can answer the same method call differently.
- Write a method that changes state and a method that only reads it.
- Predict the state of objects after a sequence of method calls.

### Key terms

- **State.** The values of an object's fields at one moment. State can change when methods run.
- **Method.** A named block of code in a class. It is called on an object and can read and change that object's fields.
- **Method call.** Writing `a.increment()` runs the method `increment` on the object that `a` refers to.
- **Side effect.** A change a method makes outside its own local variables, for example changing a field.
- **Return value.** The value a method gives back with `return`. A method with return type `void` gives back nothing.
- **Query method.** A method that only reads state and returns something, such as `current()` in the example.
- **Command method.** A method that changes state, such as `increment()`.
- **Parameter.** A variable in a method's header that receives a value from the caller.
- **Local variable.** A variable declared inside a method. It exists only while the method runs, unlike a field.

## Problem hook

A turnstile counts visitors. One counter variable would do for one door, but the museum has two doors, and each door must count its own visitors. The team also wants every change to the count to go through one operation, so that nobody can set the count to a wrong value by accident.

This lesson shows how a class holds the count (a field) and the operations on it (methods), and how to follow the state of each object line by line, which is the main skill for reading object code.

## Intuition

A pocket calculator has a display that shows the current number (state) and keys that change or read it (behavior). Pressing a key does not create a new calculator; it changes the one in your hand. Two calculators on two desks have their own displays and can show different numbers after the same key presses.

The limit of the picture: a calculator has fixed keys, while you decide what methods your class has.

## When to use

- An object has a value that changes over time, and the changes follow a rule.
- You want to name the operations (`increment`, `deposit`) instead of editing a variable directly.
- You need to find out why a program printed an unexpected value: trace the state after each call.
- Two parts of a program must read the same value through one operation.

## Template code

```java
class Counter {
    int count;

    void increment() {
        count = count + 1;
    }

    int current() {
        return count;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.increment();
        a.increment();
        b.increment();
        System.out.println(a.current());
        System.out.println(b.current());
    }
}
```

Output:

```text
2
1
```

The field `count` is the state. `increment()` is a command method: it changes the field and returns nothing (`void`). `current()` is a query method: it returns the field and changes nothing. Each `Counter` object has its own `count`, so `a` ends at 2 and `b` at 1.

## Complexity

A method call that reads or assigns a field takes constant time. The cost to watch is the reader's: to know the state of an object you must follow every call made on it, in order. A small table with one row per object and one column per field, updated line by line, is the standard way to do it.

The trace has a fixed shape. For each statement, find which object the reference points to, run the method on that object, and write down the new field values. Objects that were not touched keep their old values.

## Common mistakes

- Updating the wrong object in a trace. The object before the dot decides which fields change.
- Assuming a method call changes every object of the class. A method works on one object.
- Confusing a local variable with a field. A local variable disappears when the method ends; a field stays with the object.
- Forgetting `return`. A method declared to return `int` must return a value on every path that completes normally; it cannot simply run to its closing brace.
- Reading `count = count + 1` as an equation. It is an assignment: compute the right side, then store it.

## Edge cases

- Calling a command method zero times leaves the default state (`count` is `0`).
- A method with no parameters is called with empty parentheses: `a.increment()`.
- Two references to one object see the same field; two objects see separate fields (OOP 6 shows the first case).
- A method may read a field and return it without changing anything, so calling it twice gives the same answer.

## Worked example

**Problem.** Trace `a` and `b` in the template program and find the output.

| After statement         | `a.count` | `b.count` |
| ----------------------- | --------- | --------- |
| creation of `a` and `b` | 0         | 0         |
| `a.increment();`        | 1         | 0         |
| `a.increment();`        | 2         | 0         |
| `b.increment();`        | 2         | 1         |

`a.current()` returns 2 and `b.current()` returns 1.

**Answer.** The program prints `2` and then `1`. The same method gave different results because the two objects had different state.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the difference between a field and a local variable?
2. Which method of `Counter` is a command and which is a query? How can you tell?
3. After `a.increment(); a.increment(); b.increment();`, what are the two counts?
4. Why does the same call `current()` return different values for `a` and `b`?
5. What does `count = count + 1;` do, in order?
6. What would happen if `increment` had no effect on `count`? Which method would be wrong?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A field belongs to the object and stays while the object exists; a local variable exists only while a method runs (Key terms; Common mistakes).
2. `increment` is a command because it changes `count` and returns `void`; `current` is a query because it returns `count` and changes nothing (Template code).
3. 2 and 1 (Worked example).
4. Each object has its own `count`, and the method reads the field of the object before the dot (Template code; Intuition).
5. It computes the right side from the old value, adds 1, and stores the result in the field (Common mistakes).
6. `increment` would be wrong, since it exists to change the state; `current` would still return the field correctly (Key terms).
