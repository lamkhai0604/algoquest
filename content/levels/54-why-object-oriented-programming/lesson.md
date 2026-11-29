# Why Object-Oriented Programming?

## Learning objectives

- Describe how an object groups data (state) and the code that works on it (behavior).
- Compare a program written with separate variables and functions to one written with objects.
- Name one benefit and one cost of organizing code around objects.
- Recognize small programs where objects add little and plain functions are enough.
- Read a short Java class and say which part is data and which part is behavior.

### Key terms

- **Procedural style.** Organizing a program as data in variables plus functions that receive the data they need. The functions and the data are separate.
- **Object.** A unit that keeps its own data and the operations on that data together. A bank account with its balance and its deposit operation is one object.
- **Class.** The written description (the blueprint) from which objects are created. OOP 2 explains the difference in detail.
- **State.** The data an object holds right now, for example a balance of 5,000 cents. State can change over time.
- **Behavior.** What an object can do: its operations, which are written as methods in Java. A method may read or change the state.
- **Method.** A function that belongs to a class. It runs on one object and can use that object's data.
- **Field.** A variable that belongs to an object and holds part of its state.
- **Trade-off.** A choice where gaining one benefit costs something else. Every design choice in this course is a trade-off.
- **Cents.** Money kept as a whole number of cents (`long`), so that 5,000 means 50.00. Whole numbers avoid the rounding surprises of decimal types.

## Problem hook

A bank program keeps the balance of each customer. At first there are two customers, so two variables and one function are enough. Then the bank adds a name, a limit, a history of operations and rules about who may withdraw. Every function now needs a long list of parameters, and nothing says which variables belong to the same customer. One mistake, such as passing Anna's balance with Ben's limit, produces wrong money and no error.

Object-oriented programming (OOP) is one way to prevent this. It puts the data of one customer and the operations on it in one place, so the program can say "this account" instead of "this balance, that limit and that history". This lesson shows the idea on the smallest example and is honest about when it does not help.

## Intuition

Think of a physical tool such as a kettle. You do not pass water, a heating element and a switch to a separate machine; the kettle holds its own parts, and you ask it to boil. You use the kettle through a few operations (fill, switch on) and do not care how the parts are arranged inside.

An object works the same way: it holds its own data and offers operations. The limit of the comparison is that a kettle is built once in a factory, while a program creates objects on demand with `new`, and many objects of the same kind exist at once, each with its own state.

## When to use

- Several pieces of data always travel together (a balance, an owner, a limit) and the same operations apply to every group.
- The program has many things of the same kind, each with its own state, such as many accounts or many characters in a game.
- The rules for changing the data (a withdrawal may not exceed the balance) should live in one place and not be repeated in every function.
- You want to change how something works inside without changing the code that uses it.

## Template code

```java
class BankAccount {
    long balanceCents;

    void deposit(long amountCents) {
        balanceCents = balanceCents + amountCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount anna = new BankAccount();
        BankAccount ben = new BankAccount();
        anna.deposit(5000);
        ben.deposit(1200);
        System.out.println("Anna: " + anna.balanceCents);
        System.out.println("Ben: " + ben.balanceCents);
    }
}
```

The same program written in the procedural style:

```java
public class Main {
    static long deposit(long balanceCents, long amountCents) {
        return balanceCents + amountCents;
    }

    public static void main(String[] args) {
        long balanceAnna = 0;
        long balanceBen = 0;
        balanceAnna = deposit(balanceAnna, 5000);
        balanceBen = deposit(balanceBen, 1200);
        System.out.println("Anna: " + balanceAnna);
        System.out.println("Ben: " + balanceBen);
    }
}
```

Both programs print the same two lines. In the object version, `balanceCents` is a **field** of each `BankAccount`, and `deposit` is a **method** that changes the field of the object it is called on. In the procedural version the balance is a separate variable and `deposit` receives it and returns the new value.

## Complexity

Objects do not make a program faster; the program above does the same work both ways. What changes is how much the reader must keep in mind. In the procedural version the reader tracks one variable per customer and must remember which variable goes with which call. In the object version the question "whose balance is this?" is answered by the name `anna` or `ben` in front of the dot.

There is a cost. A class needs a few more lines to write, and a beginner must learn new words (class, object, field, method) before the benefit is visible. For a program of ten lines with one number, the procedural version is clearer, and that is a good answer when someone asks whether OOP is needed.

## Common mistakes

- Believing that OOP is always better. It helps when state and rules grow; for a small one-off calculation plain functions are shorter and just as correct.
- Thinking that an object is only a bag of variables. Without the operations that protect and use the data, the object adds little.
- Writing a class for every noun. A class should earn its place by holding state or rules, not by naming something.
- Using `double` for money. Whole cents in a `long` give exact results for addition and subtraction as long as the values stay inside the `long` range.
- Expecting the two programs above to behave differently. The output is the same; only the organization differs.

## Edge cases

- Zero customers: the object program has no objects to create, and nothing breaks.
- Many objects of one class: each has its own `balanceCents`, so `anna.deposit(1)` never changes `ben`.
- A program with one account and no rules: the class is correct, but a single variable would also do.
- A very large balance: `long` holds up to about 9 × 10¹⁸ cents, far beyond any real account.

## Worked example

**Problem.** A shop program stores the price of two products and applies a discount of 10%. Decide whether to use objects, and justify the choice.

1. List the data: two prices. List the operations: apply one discount rule.
2. The data does not carry its own rules, and there is one operation applied the same way to both numbers.
3. A function `discounted(priceCents)` that returns `priceCents * 90 / 100` is enough.
4. If the shop later adds a name, a stock count and a rule that stops selling at zero stock for every product, the data and the rules start to belong together, and a `Product` class becomes worth writing.

**Answer.** Plain functions for now; objects when each product needs its own state and rules. The trade-off is a few extra lines now against clearer ownership later.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What are the two things an object keeps together?
2. In `BankAccount anna = new BankAccount();`, which part of the example is data and which part is behavior (when you read the whole class)?
3. In the procedural program, what could go wrong if the program has 50 customers and each balance is a separate variable?
4. Give one situation where a class is not worth writing, and say why.
5. Why does the lesson store money as `long` cents and not as `double`?
6. Does using objects make the program faster? What does it change instead?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Data (state) and the operations on it (behavior) (Key terms; Intuition).
2. The field `balanceCents` is data; the method `deposit` is behavior (Template code).
3. The wrong variable can be passed to a function and nothing reports the mistake, because nothing ties a balance to its owner (Problem hook).
4. A program of a few lines with one value and one rule, such as applying a discount to two prices; a function is shorter and as correct (Worked example; Common mistakes).
5. Whole cents in a long add and subtract exactly within the `long` range; decimal types can give small rounding errors (Key terms).
6. No, the work is the same; it changes how much a reader must keep in mind and where the rules live (Complexity).
