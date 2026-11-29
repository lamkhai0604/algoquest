# Encapsulation and Access Modifiers

## Learning objectives

- Mark fields `private` and expose only the operations that other code needs.
- Explain how `private` lets a class protect its own rules.
- Write a getter that reads state and a method that changes state only after a check.
- Return `false` from an operation that is rejected, as this course does before exceptions are taught.
- Predict the effect of a rejected deposit or withdrawal on the balance.

### Key terms

- **Encapsulation.** Keeping an object's data private and letting other code use it only through the object's methods, so the object controls how its state changes.
- **Access modifier.** A keyword that says who may use a member. `private` means only code inside the same class; no modifier means the same package.
- **`private`.** Visible only inside the class that declares it. Other classes cannot read or write a private field.
- **Getter.** A method that returns a field, such as `getBalanceCents()`. It lets others read without letting them write.
- **Invariant.** A rule that must always be true for an object, for example "the balance is never below zero".
- **Validation.** Checking a value before accepting it. Here, a deposit must be positive and must not push the balance past the largest `long` value, and a withdrawal must not exceed the balance.
- **Public interface.** The methods other code is allowed to call. Everything else is an internal detail of the class.
- **Rejected operation.** A call that is refused. In this course it returns `false` and leaves the state unchanged.

## Problem hook

With a public field, any line anywhere in the program can write `account.balanceCents = -999999`. The bank rule "the balance is never below zero" is now the job of every programmer who ever touches the account, and one forgotten check breaks it.

Encapsulation moves the rule into the class. The field becomes `private`, and the only ways to change it are `deposit` and `withdraw`, which check the rule first. This lesson shows the whole class and follows five calls on one account.

## Intuition

A bank counter has a window. You can ask the teller to deposit or withdraw, and you can ask for your balance, but you cannot walk behind the counter and edit the ledger. The teller checks each request. The window is the public interface; the ledger is private.

The limit of the picture: Java's `private` is about code organization, not security against a determined attacker. It protects a program from its own mistakes.

## When to use

- An object has a rule that must always hold (non-negative balance, positive amount).
- You want to change how data is stored later without changing the code that uses the object.
- Many parts of the program use the object and none should be able to put it in a bad state.
- You want a clear list of what the class offers: its public methods.

## Template code

```java
class BankAccount {
    private long balanceCents;

    BankAccount(long openingCents) {
        balanceCents = openingCents < 0 ? 0 : openingCents;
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

    long getBalanceCents() {
        return balanceCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount(1000);
        System.out.println(account.deposit(500));
        System.out.println(account.withdraw(2000));
        System.out.println(account.withdraw(300));
        System.out.println(account.deposit(-50));
        System.out.println(account.getBalanceCents());
    }
}
```

Output:

```text
true
false
true
false
1200
```

The field is `private`, so code in other classes, such as `Main`, cannot write `account.balanceCents`; it must call `deposit` or `withdraw`. Each method returns `false` and changes nothing when its rule fails; `deposit` also refuses an amount that would overflow the `long` balance. `getBalanceCents()` lets others read the balance.

## Complexity

Each method does a constant number of comparisons and one assignment, so deposit and withdraw run in constant time. Encapsulation costs a few extra lines for the methods and getters, and it buys a single place to check each rule.

To trace an object, write the balance after each call and note that a rejected call leaves it as it was. In the example the balance goes 1000, 1500, 1500, 1200, 1200.

## Common mistakes

- Making fields `public` "to save time". Any code can then break the invariant and the class cannot prevent it.
- Adding a getter and a setter for every field automatically. A setter that accepts any value gives the same weakness as a public field; expose operations, not raw writes.
- Forgetting that a rejected call must leave the state unchanged. Check first, then change.
- Checking only one side of a rule: a withdrawal must be positive and must not exceed the balance.
- Ignoring the returned `false`. The caller should react to a rejected deposit instead of assuming it worked.

## Edge cases

- Deposit of `0` or a negative amount: rejected (`false`), balance unchanged.
- Withdrawal equal to the balance: accepted, the balance becomes `0`.
- Withdrawal larger than the balance: rejected, the balance is unchanged.
- Negative opening balance: the constructor stores `0`, so the object is valid from the start.

## Worked example

**Problem.** Follow the five calls in the template and give the balance after each.

| Call                    | Result                      | Balance |
| ----------------------- | --------------------------- | ------- |
| `new BankAccount(1000)` | object built                | 1000    |
| `deposit(500)`          | `true`                      | 1500    |
| `withdraw(2000)`        | `false` (more than balance) | 1500    |
| `withdraw(300)`         | `true`                      | 1200    |
| `deposit(-50)`          | `false` (not positive)      | 1200    |

`getBalanceCents()` prints `1200`.

**Answer.** `true false true false 1200`, one per line. No outside code could have set the balance to a value that breaks the rules.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does `private` allow and forbid?
2. Why is a public `balanceCents` field a risk for the rule "never below zero"?
3. What does `withdraw(2000)` return in the example, and what happens to the balance?
4. Why is a setter that accepts any value a weak form of encapsulation?
5. What is the public interface of `BankAccount` in the example?
6. Name one change you could make inside the class without changing code that uses it.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Only code inside the same class may read or write it (Key terms).
2. Any code can write a bad value, and the class cannot stop it (Problem hook).
3. `false`, and the balance stays 1500 (Worked example).
4. It allows the same bad writes as a public field, only through a method name (Common mistakes).
5. The constructor, `deposit`, `withdraw` and `getBalanceCents` (Template code).
6. For example, how the balance is stored, as long as the methods keep their meaning (When to use; Intuition).
