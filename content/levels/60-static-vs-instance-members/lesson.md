# Static vs Instance Members, and the Bank Account Milestone

## Learning objectives

- Distinguish instance members (one copy per object) from `static` members (one copy for the class).
- Use a `static` counter to give each new object a unique number.
- Call a `static` method through the class name.
- Recognize the bug caused by making a per-object value `static`.
- Combine constructors, encapsulation, references and `static` in one complete `BankAccount` class.

### Key terms

- **Instance member.** A field or method that belongs to one object. Each object has its own copy of every instance field.
- **`static` member.** A field or method that belongs to the class itself. There is one copy, shared by all objects.
- **Class name call.** `Ticket.totalIssued()` calls a static method through the class, with no object needed.
- **Shared state.** A value that every object of the class sees. Changing it in one place changes it for all.
- **`final`.** A field that can be assigned only once: in its declaration or in the constructor. It cannot be reassigned afterwards, though an object it refers to can still change. It is used for values such as an account id.
- **Counter.** A `static` field that increases each time an object is built, used here to produce unique numbers.
- **Milestone.** A project that combines the ideas of a module. This one is a full `BankAccount` class.
- **Utility method.** A `static` method that uses only its parameters, with no object state.

## Problem hook

A ticket office gives every ticket a unique number: 1, 2, 3. Where does the program remember how many tickets were issued? Not in the ticket objects; each knows only its own number. The count belongs to the idea of "ticket" and not to any one ticket.

Java's `static` keyword marks a member that belongs to the class. The same keyword is also the source of a classic bug: marking a field `static` that should be per-object, so that every object shares one value. After the two small examples, the module ends with the Bank Account milestone that uses everything from OOP 1 to 7.

## Intuition

A school has many students (objects), each with their own name. The number of students enrolled is not stored by any student; it is a fact about the school. If every student kept their own copy of the total, the copies would disagree.

Instance fields are the student's name. The `static` field is the school's total. The limit of the picture: Java also lets you read a static field through an object name, which hides the fact that it is shared, so prefer the class name.

## When to use

- A value is about the class as a whole: a counter, a constant, a shared setting.
- A helper method needs no object state, such as a conversion.
- You need a unique id for each object that is built.
- You must decide whether a field belongs to one object or to all of them.

## Template code

```java
class Ticket {
    static int issued = 0;
    int number;
    String owner;

    Ticket(String owner) {
        issued = issued + 1;
        this.number = issued;
        this.owner = owner;
    }

    static int totalIssued() {
        return issued;
    }
}

public class Main {
    public static void main(String[] args) {
        Ticket t1 = new Ticket("Mai");
        Ticket t2 = new Ticket("Long");
        System.out.println(t1.number + " " + t1.owner);
        System.out.println(t2.number + " " + t2.owner);
        System.out.println(Ticket.totalIssued());
    }
}
```

Output:

```text
1 Mai
2 Long
2
```

`issued` is `static`: one copy, shared. Each constructor call increases it and copies the new value into the object's own `number`. `owner` is an instance field, so each ticket keeps its own.

Now the same idea applied to the wrong field:

```java
class Ticket {
    static String owner;
    Ticket(String o) { owner = o; }
}
public class Main {
    public static void main(String[] args) {
        Ticket a = new Ticket("Mai");
        Ticket b = new Ticket("Long");
        System.out.println(a.owner);
        System.out.println(b.owner);
    }
}
```

This prints `Long` twice, because `owner` is `static`: there is one `owner`, and the second constructor overwrote it.

## Complexity

Reading or writing a static field takes constant time, like an instance field. The difference is lifetime and sharing: a static field exists once per loaded class (once for the whole run of a small program like this), and an instance field exists once per object.

The cost to watch is hidden coupling. Every code path that changes a static field affects every object, so the number of places that change it should be small and obvious. Here only the constructor changes `issued`.

## Common mistakes

- Making a per-object field `static`. Every object then shares one value, as in the `owner` example.
- Calling an instance method from `static` code with no object. A static method has no `this`.
- Reading a static field through an object (`t1.issued`). It compiles but looks per-object; write `Ticket.issued` or use a static method.
- Using a static counter for ids and forgetting that it is shared by every object, including ones built in tests.
- Making everything `static` to avoid creating objects. That brings back the procedural style without its benefits.

## Edge cases

- No object created yet: the static counter is still `0`, and a static method can be called.
- Two objects created: the counter is `2`, and each object holds its own number (`1` and `2`).
- A `final` field cannot be assigned a second time, even inside another method.
- A static method cannot use `this` or instance fields directly.

## Worked example

**Problem.** Trace the ticket program.

1. Before any `new`, `Ticket.issued` is `0`.
2. `new Ticket("Mai")`: `issued` becomes 1, `number` is 1, `owner` is `Mai`.
3. `new Ticket("Long")`: `issued` becomes 2, `number` is 2, `owner` is `Long`.
4. The first two `println` calls read each object's own fields: `1 Mai` and `2 Long`.
5. `Ticket.totalIssued()` reads the shared counter: `2`.

**Answer.** `1 Mai`, `2 Long`, `2`. The bad version makes `owner` static, so both tickets show `Long`.

**Milestone.** The class below combines everything in Module 1: constructor, `private` fields, a `final` id, a static counter, validation, a getter set, a reference parameter and a `null` check.

```java
class BankAccount {
    private static long nextId = 1;
    private static int accountsOpened = 0;

    private final long id;
    private final String owner;
    private long balanceCents;

    BankAccount(String owner, long openingCents) {
        this.id = nextId;
        nextId = nextId + 1;
        accountsOpened = accountsOpened + 1;
        this.owner = owner;
        this.balanceCents = openingCents < 0 ? 0 : openingCents;
    }

    boolean deposit(long amountCents) {
        if (amountCents <= 0 || amountCents > Long.MAX_VALUE - balanceCents) {
            return false;
        }
        balanceCents = balanceCents + amountCents;
        return true;
    }

    boolean withdraw(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        return true;
    }

    boolean transferTo(BankAccount target, long amountCents) {
        if (target == null || target == this
                || amountCents > Long.MAX_VALUE - target.balanceCents) {
            return false;
        }
        if (!withdraw(amountCents)) {
            return false;
        }
        target.deposit(amountCents);
        return true;
    }

    long getId() {
        return id;
    }

    String getOwner() {
        return owner;
    }

    long getBalanceCents() {
        return balanceCents;
    }

    static int getAccountsOpened() {
        return accountsOpened;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount anna = new BankAccount("Anna", 10000);
        BankAccount ben = new BankAccount("Ben", 2500);
        System.out.println(anna.getId() + " " + anna.getOwner() + " " + anna.getBalanceCents());
        System.out.println(ben.getId() + " " + ben.getOwner() + " " + ben.getBalanceCents());
        System.out.println(anna.transferTo(ben, 4000));
        System.out.println(anna.transferTo(ben, 9000));
        System.out.println(anna.transferTo(null, 100));
        System.out.println(anna.getBalanceCents() + " " + ben.getBalanceCents());
        System.out.println(BankAccount.getAccountsOpened());
    }
}
```

Output of the main method:

```text
1 Anna 10000
2 Ben 2500
true
false
false
6000 6500
2
```

The transfer of 4000 succeeds, the transfer of 9000 is rejected because Anna has only 6000 left, and the transfer to `null` is rejected. `transferTo` also rejects an amount the target could not hold without overflowing a `long`, so no value is lost between the two accounts. The class counter says two accounts were opened.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What is the difference between an instance field and a static field?
2. In the ticket program, why does `Ticket.totalIssued()` return 2?
3. Why does the bad example print `Long` twice?
4. Why can a static method not use `this`?
5. In the milestone, which fields are `final`, and why?
6. In `transferTo`, which two checks guard against a `null` target and a transfer to the same account?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. An instance field has one copy per object; a static field has one copy for the whole class (Key terms).
2. Two constructors ran, and each increased the shared counter (Worked example).
3. `owner` is static, so there is one copy and the second constructor overwrote the first (Template code).
4. A static method runs without an object, so there is nothing for `this` to refer to (Edge cases).
5. `id` and `owner`: they are set once in the constructor and must not change (Milestone code).
6. `target == null` and `target == this` (Milestone code).
