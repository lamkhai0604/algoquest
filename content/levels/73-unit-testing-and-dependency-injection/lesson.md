# Unit Testing, Dependency Injection, and the Library Management Milestone

## Learning objectives

- Write a small unit test that arranges data, acts, and checks one result.
- Explain why testing one class in isolation helps find bugs fast.
- Pass a dependency into a class through the constructor (dependency injection).
- Replace a real dependency with a fake in a test.
- Read a test run that ends with `0 failures`, and explain what a failure would show.

### Key terms

- **Unit test.** A small automated check of one piece of code, such as a method, that passes or fails.
- **Arrange, act, assert.** The three parts of a test: prepare the data, run the code, check the result.
- **Dependency.** Another object that a class needs to do its job, such as a `Notifier`.
- **Dependency injection.** Giving a class its dependencies from outside, usually through the constructor, instead of letting it create them.
- **Fake.** A simple replacement object used in a test, such as `FakeNotifier`, that records what was sent.
- **Test double.** Any stand-in used in tests. Fake is one kind.
- **Regression.** A bug that returns after it was fixed, or a new bug in old behavior. Tests catch it.
- **JUnit.** The common Java testing library. This lesson uses plain `main` and a small `check` method so that nothing needs installing.

## Problem hook

A wallet should send an alert when the balance falls below 1000. Testing this with a real email class would send real emails on every run. And without any test, a later change to `pay` can break the alert and nobody notices until a customer complains.

Two habits fix this: write small tests that run in a moment, and give the wallet its notifier from outside, so that a test can pass a fake. The module ends with a Library Management milestone built this way.

## Intuition

A smoke detector is tested by pressing a button, not by setting fire to the house. The button replaces the real danger with a safe stand-in and still checks that the alarm works.

A fake notifier is that button: it replaces the real email with a safe object that records what would have been sent, so the test can look at it.

## When to use

- You change code and want to know at once whether old behavior still works.
- A class uses something slow, costly or risky: email, network, a clock.
- You want to document the expected behavior with examples that run.
- You refactor (OOP 19) and need a safety net.

## Template code

```java
interface Notifier {
    void send(String to, String message);
}

class EmailNotifier implements Notifier {
    public void send(String to, String message) {
        System.out.println("email to " + to + ": " + message);
    }
}

class FakeNotifier implements Notifier {
    int sent = 0;
    String lastMessage = "";

    public void send(String to, String message) {
        sent = sent + 1;
        lastMessage = message;
    }
}

class Wallet {
    private final Notifier notifier;
    private long balanceCents;

    Wallet(Notifier notifier, long balanceCents) {
        this.notifier = notifier;
        this.balanceCents = balanceCents;
    }

    boolean pay(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        if (balanceCents < 1000) {
            notifier.send("owner", "low balance: " + balanceCents);
        }
        return true;
    }

    long getBalanceCents() {
        return balanceCents;
    }
}

public class Main {
    static int failures = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) {
            System.out.println("PASS " + name);
        } else {
            failures = failures + 1;
            System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
        }
    }

    public static void main(String[] args) {
        FakeNotifier fake = new FakeNotifier();
        Wallet wallet = new Wallet(fake, 1500);
        check("pay accepted", true, wallet.pay(200));
        check("no alert above limit", 0, fake.sent);
        check("pay too much rejected", false, wallet.pay(5000));
        check("pay to low balance", true, wallet.pay(400));
        check("alert sent once", 1, fake.sent);
        check("alert text", "low balance: 900", fake.lastMessage);
        check("balance", 900L, wallet.getBalanceCents());
        System.out.println(failures + " failures");
        new Wallet(new EmailNotifier(), 1100).pay(200);
    }
}
```

Output:

```text
PASS pay accepted
PASS no alert above limit
PASS pay too much rejected
PASS pay to low balance
PASS alert sent once
PASS alert text
PASS balance
0 failures
email to owner: low balance: 900
```

`Wallet` receives a `Notifier` in its constructor, so it does not know whether it is talking to email or to a fake. Each `check` compares an expected value with the actual one and prints `PASS` or `FAIL`. After the tests, the real `EmailNotifier` is used once to show the same wallet working with a different dependency. The balance goes 1500, 1300, 900; the alert is sent once, when it falls under 1000.

## Complexity

A test costs the time to write it and a moment to run. A test of one object with fakes is usually very fast (typically well under a millisecond on a normal computer), so thousands can run on every change.

The cost of not testing grows with the code: each change needs manual checks, and a bug found late costs more to find. Dependency injection costs one constructor parameter per dependency, which is cheap compared with the freedom it gives.

## Common mistakes

- Testing several things in one check. When it fails you cannot tell which behavior broke.
- Using the real dependency in a unit test. The test becomes slow or has side effects.
- Letting the class create its own dependency inside the constructor (`new EmailNotifier()`), which makes a fake impossible.
- Writing a test that passes whatever the code does, for example one that never checks a result.
- Skipping the failure case. A test for "pay too much is rejected" is as important as a test for success.

## Edge cases

- A test with `expected.equals(actual)` needs matching types: `900L` and `900` are different objects.
- A fake can count calls (`sent`) and keep the last message for inspection.
- A rejected action must not send an alert: the test checks `sent` stays `0`.
- If a test fails, the line `FAIL name: expected ... but was ...` shows both values.

## Worked example

**Problem.** Trace the wallet tests, then read the Library Management milestone.

1. `Wallet(fake, 1500)`. `pay(200)` is accepted: balance 1300, above 1000, so no alert: `fake.sent` is `0`.
2. `pay(5000)` is rejected: balance unchanged.
3. `pay(400)`: balance 900, below 1000, so the notifier is called once with `low balance: 900`. In this version every accepted payment that leaves the balance below 1000 sends an alert, not only the payment that crosses the line.
4. The seven checks all print `PASS`, and the run reports `0 failures`.

**Milestone: Library Management.** It combines associations (OOP 15), a diagram-ready design (OOP 16), focused classes (OOP 17), an interface and dependency injection (OOP 18, 20) and tests:

```java
import java.util.ArrayList;
import java.util.List;

interface Notifier {
    void send(String to, String message);
}

class FakeNotifier implements Notifier {
    final List<String> messages = new ArrayList<>();

    public void send(String to, String message) {
        messages.add(to + ": " + message);
    }
}

class Book {
    private final String title;
    private Member borrower;

    Book(String title) {
        this.title = title;
    }

    String getTitle() {
        return title;
    }

    boolean isAvailable() {
        return borrower == null;
    }

    void lendTo(Member member) {
        borrower = member;
    }

    void giveBack() {
        borrower = null;
    }
}

class Member {
    private final String name;
    private final List<Book> borrowed = new ArrayList<>();

    Member(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }

    int borrowedCount() {
        return borrowed.size();
    }

    void add(Book book) {
        borrowed.add(book);
    }

    boolean remove(Book book) {
        return borrowed.remove(book);
    }
}

class Library {
    static final int LIMIT = 2;

    private final List<Book> books = new ArrayList<>();
    private final Notifier notifier;

    Library(Notifier notifier) {
        this.notifier = notifier;
    }

    void addBook(Book book) {
        books.add(book);
    }

    private Book find(String title) {
        for (Book book : books) {
            if (book.getTitle().equals(title)) {
                return book;
            }
        }
        return null;
    }

    boolean lend(String title, Member member) {
        Book book = find(title);
        if (book == null || !book.isAvailable() || member.borrowedCount() >= LIMIT) {
            return false;
        }
        book.lendTo(member);
        member.add(book);
        if (member.borrowedCount() == LIMIT) {
            notifier.send(member.getName(), "loan limit reached");
        }
        return true;
    }

    boolean giveBack(String title, Member member) {
        Book book = find(title);
        if (book == null || !member.remove(book)) {
            return false;
        }
        book.giveBack();
        return true;
    }
}

public class Main {
    static int failures = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) {
            System.out.println("PASS " + name);
        } else {
            failures = failures + 1;
            System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
        }
    }

    public static void main(String[] args) {
        FakeNotifier fake = new FakeNotifier();
        Library library = new Library(fake);
        library.addBook(new Book("Dune"));
        library.addBook(new Book("Emma"));
        library.addBook(new Book("Ulysses"));
        Member ann = new Member("Ann");
        Member bo = new Member("Bo");

        check("lend Dune", true, library.lend("Dune", ann));
        check("Dune already on loan", false, library.lend("Dune", bo));
        check("unknown title", false, library.lend("Hamlet", ann));
        check("no alert yet", 0, fake.messages.size());
        check("lend Emma", true, library.lend("Emma", ann));
        check("alert at limit", "[Ann: loan limit reached]", fake.messages.toString());
        check("limit blocks third", false, library.lend("Ulysses", ann));
        check("Bo cannot return Ann's book", false, library.giveBack("Dune", bo));
        check("Ann returns Dune", true, library.giveBack("Dune", ann));
        check("Bo can now borrow Dune", true, library.lend("Dune", bo));
        System.out.println(failures + " failures");
    }
}
```

Output:

```text
PASS lend Dune
PASS Dune already on loan
PASS unknown title
PASS no alert yet
PASS lend Emma
PASS alert at limit
PASS limit blocks third
PASS Bo cannot return Ann's book
PASS Ann returns Dune
PASS Bo can now borrow Dune
0 failures
```

`Library` receives a `Notifier`, so the test passes a `FakeNotifier` and reads its messages. The loan limit is 2: the second book sends the alert, and the third lend is refused.

**Answer.** `0 failures` in both programs. A change that broke any rule would print a `FAIL` line naming the check (the `check` helper expects a non-null expected value; an exception thrown before it runs would stop the program instead).

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What are the three parts of a unit test?
2. Why does `Wallet` take a `Notifier` in its constructor?
3. What does `FakeNotifier` record, and how does a test use it?
4. Why is the test for a rejected payment as important as the test for an accepted one?
5. What would the output look like if `pay` forgot to send the alert?
6. In the milestone, how does the test know the limit alert was sent?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Arrange the data, act by calling the code, assert the result (Key terms).
2. So a test can pass a fake and the class does not depend on a concrete notifier (Template code; Key terms).
3. It counts calls and keeps the last message, which the test then compares (Template code).
4. Rejected cases protect the rules; a bug there may let invalid actions through (Common mistakes).
5. The check `alert sent once` would print `FAIL ... expected 1 but was 0` (Edge cases; Template code).
6. It compares the whole list of messages in the fake with `[Ann: loan limit reached]`, so a missing or extra alert shows up as a named `FAIL` (Worked example).
