# Classes, Objects, and References

## Learning objectives

- Distinguish a class (the blueprint), an object (one thing built from it) and a reference variable (the name that points to the object).
- Create two objects of one class and show that each has its own field values.
- Read and write the fields of an object with the dot operator.
- Predict the default value of a field that has not been assigned.
- Say what the line `Car car1 = new Car();` does, piece by piece.

### Key terms

- **Class.** The blueprint. It lists the fields and methods that every object of that kind has. It is code that you write once.
- **Object (instance).** One thing built from the blueprint, with its own values for the fields. You can build many objects from one class. The words object and instance mean the same here.
- **`new`.** The keyword that builds an object from a class and gives back a way to reach it.
- **Reference variable.** A variable that does not hold the object itself but a way to find it. `car1` is a reference variable; the object lives elsewhere in memory.
- **Dot operator.** Writing `car1.color` reaches the field `color` of the object that `car1` refers to.
- **Default value.** The value a field has before any assignment: `0` for numbers, `false` for `boolean`, and `null` (no object) for object types such as `String`.
- **Type.** The kind of a variable. In `Car car1`, `Car` is the type of the reference variable.
- **Field.** A variable that belongs to each object of the class.

## Problem hook

A garage program must describe two cars: one red car going 50 km/h and one blue car that has not started. Writing two sets of variables (`color1`, `speed1`, `color2`, `speed2`) repeats the same idea, and the program needs a new set for every car.

A class solves this: you describe a car once and then build as many cars as you need. The new difficulty for beginners is vocabulary. People say "the car" for the blueprint, for one car and for the variable. This lesson separates the three words and gives each its own picture.

## Intuition

A house plan is the class. Each house built from the plan is an object, with its own paint and its own furniture. A card in your pocket with the address of one house is the reference variable: it is not the house, but it tells you where to find it.

The limits of the picture: changing the plan later does not change a house that is already built, and a house can have several address cards pointing to it. OOP 6 uses that second fact.

## When to use

- You need several things of the same kind that each keep their own values.
- You want the fields of a concept to be written once and used everywhere.
- You need to tell apart "the kind of thing" (the class) from "this particular thing" (an object).
- You want to pass a whole thing, such as one car, to a method with a single reference.

## Template code

```java
class Car {
    String color;
    int speed;
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car();
        Car car2 = new Car();
        car1.color = "red";
        car1.speed = 50;
        car2.color = "blue";
        System.out.println(car1.color + " " + car1.speed);
        System.out.println(car2.color + " " + car2.speed);
    }
}
```

Output:

```text
red 50
blue 0
```

`class Car` declares two fields. `new Car()` builds one object whose fields have default values (`null` and `0`). `Car car1` declares the reference variable, and `=` makes it refer to the new object. The second car is a separate object, so `car2.speed` is still the default `0`.

## Complexity

Creating an object costs a little memory for its fields, and creating thousands of small objects is normal in Java. Reading a field through a reference takes constant time: Java follows the reference once.

What to keep in mind is the count. One class can have any number of objects, and every `new` creates one more. Two reference variables that were declared separately and given separate `new` expressions refer to two different objects.

## Common mistakes

- Saying "car1 is the object". `car1` is a reference variable; the object is what it refers to.
- Expecting that two objects of one class share their field values. Each object has its own copy of every field.
- Forgetting that a field has a default value and not a random one. A `String` field is `null` until assigned, and `null` is not the same as an empty string.
- Using a reference that holds `null`, for example `Car spare = null;` followed by `spare.speed = 10;`. There is no object, so the program fails when it runs. A local variable that was never assigned at all does not compile.
- Confusing the class name with the variable name. `Car` is the type; `car1` is the variable.

## Edge cases

- A field never assigned keeps its default: `0` for `int`, `false` for `boolean`, `null` for `String`.
- Two `new Car()` calls build two objects, even when all field values end up equal.
- A reference variable can be declared without an object: `Car spare = null;` means "no car yet".
- Assigning `car1.speed = 50` changes only the object `car1` refers to.

## Worked example

**Problem.** Trace the program in the template. What do `car1` and `car2` hold after each statement?

1. `Car car1 = new Car();` builds object A with `color = null`, `speed = 0`. `car1` refers to A.
2. `Car car2 = new Car();` builds object B with the same default values. `car2` refers to B.
3. `car1.color = "red"; car1.speed = 50;` changes A only: `red`, `50`.
4. `car2.color = "blue";` changes B only: `blue`, `0`.
5. The two `println` calls print A and then B.

**Answer.** `red 50` and `blue 0`. Object A and object B never affect each other, because each field belongs to its own object.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the difference between a class and an object?
2. What does `Car car1 = new Car();` do, step by step?
3. Is `car1` the car itself? Explain what it is.
4. After `car1.speed = 50;`, what is `car2.speed` in the template program, and why?
5. What is the default value of an unassigned `int` field, `boolean` field and `String` field?
6. Why does `Car spare = null;` followed immediately by `spare.speed = 10;` fail?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. The class is the blueprint written once; an object is one thing built from it, with its own field values (Key terms; Intuition).
2. `Car car1` declares a reference variable, `new Car()` builds an object with default field values, and `=` makes the variable refer to that object (Template code).
3. No. It is a reference variable that tells Java where to find the object (Key terms; Common mistakes).
4. `0`, because `car2` refers to a different object with its own `speed` field (Template code; Worked example).
5. `0`, `false` and `null` (Key terms; Edge cases).
6. `spare` holds `null`, so there is no object and no field to write; the program throws a `NullPointerException` when it runs. A local variable that was never assigned does not compile (Common mistakes; Edge cases).
