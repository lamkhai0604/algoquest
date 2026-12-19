# The Singleton Pattern and Its Costs

## Learning objectives

- State what a Singleton guarantees: one instance with one global access point.
- Write a Singleton as a single-element `enum`.
- Explain three costs: hidden global state, hidden dependencies and harder tests.
- Replace a Singleton with an object passed through a constructor, and say when each is the right choice.

### Key terms

- **Singleton.** A class that has exactly one instance, reachable from anywhere in the program.
- **Global state.** Data that any code can read or change, so a change in one place affects code far away.
- **Hidden dependency.** A class that uses something (here `AppConfig.INSTANCE`) without it appearing in its constructor or method parameters.
- **Dependency injection.** Giving a class the objects it needs from outside, usually through its constructor, and not letting it find them itself.
- **Single-element enum.** An `enum` with one constant. Java creates that constant once, which gives a Singleton with very little code.
- **Creational pattern.** A pattern about how objects are created.

## Problem hook

A program needs one shared object, for example the application settings: language, theme, file paths. Two copies would disagree. A Singleton guarantees one instance and gives code across the program one access point, `AppConfig.INSTANCE`.

That is also the danger. Any class can read or change the settings without saying so, and a test that changes the language leaves it changed for the next test. This lesson shows the pattern and its price, so that you choose it on purpose and not by habit.

## Intuition

A town has one mayor's office. Everyone knows the address, and there cannot be two. That is convenient. But if anyone can walk in and rewrite the town rules, you can never be sure what the rules are when you arrive.

A Singleton is the single office. Passing the settings in is like handing each visitor a copy of the rules they need.

## When to use

- Exactly one instance is a real rule of the problem, such as one connection to a device or one registry.
- The object is created once and then only read, so there is no changing state to leak.
- The platform already provides it: `Runtime.getRuntime()` returns the one `Runtime` of the running application.

Do not use it when:

- The object holds data that changes: the change reaches every user of it.
- You want to test a class in isolation: a shared instance carries state from one test into the next.
- You only need "one in this program" for convenience: create it once and pass it to the classes that need it.
- Several threads will use it and you have not made it safe for that.

| | Singleton | Object passed in |
|---|---|---|
| How a class gets it | `AppConfig.INSTANCE`, from anywhere | Through the constructor |
| Dependency visible? | No | Yes, in the constructor |
| Tests can use another copy? | Hard | Easy |
| Guarantees one instance? | Yes | No, the caller must create only one |

## Template code

```java
enum AppConfig {
    INSTANCE;

    private String language = "en";

    String language() {
        return language;
    }

    void setLanguage(String language) {
        this.language = language;
    }
}

class Greeter {
    String greet() {
        return AppConfig.INSTANCE.language().equals("vi") ? "Xin chao" : "Hello";
    }
}

class Settings {
    private String language = "en";

    String language() {
        return language;
    }

    void setLanguage(String language) {
        this.language = language;
    }
}

class PassedGreeter {
    private final Settings settings;

    PassedGreeter(Settings settings) {
        this.settings = settings;
    }

    String greet() {
        return settings.language().equals("vi") ? "Xin chao" : "Hello";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(AppConfig.INSTANCE == AppConfig.INSTANCE);
        Greeter greeter = new Greeter();
        System.out.println(greeter.greet());
        AppConfig.INSTANCE.setLanguage("vi");
        System.out.println(greeter.greet());
        // A second "test" starts from the same shared state.
        System.out.println(new Greeter().greet());

        PassedGreeter first = new PassedGreeter(new Settings());
        Settings other = new Settings();
        other.setLanguage("vi");
        PassedGreeter second = new PassedGreeter(other);
        System.out.println(first.greet());
        System.out.println(second.greet());
    }
}
```

Output:

```text
true
Hello
Xin chao
Xin chao
Hello
Xin chao
```

`AppConfig` is an `enum` with one constant, `INSTANCE`, so Java creates exactly one object and the first `println` compares it with itself: `true`. `Greeter` reads the language from it without any parameter, which is the hidden dependency. After `setLanguage("vi")`, every `Greeter`, including a brand-new one, greets in Vietnamese: the state is shared. `PassedGreeter` receives a `Settings` through its constructor, so two greeters with two settings objects give two different results.

## Complexity

At run time a Singleton is cheap: after the class is initialized on first use, reading it is a field access. The real costs are in design. Every class that uses it is coupled to that one global name, and any change to its state is visible everywhere.

With threads the question becomes how the instance is created and how its state is protected. Java creates an `enum` constant once, when the enum class is initialized. That does not make later changes to the data inside it safe: if several threads change it, they still need synchronization.

## Common mistakes

- Making a Singleton because "there is only one in my program today". That is a fact about now, not a rule of the problem.
- Putting changeable state in it, so tests and unrelated code affect each other.
- Reading it from deep inside a class, so nobody can see from the constructor that the class depends on it.
- Writing a hand-made version with a non-private constructor, or creating the instance lazily without protection from threads, so a second instance can appear.
- Treating it as a place to dump unrelated shared things.

## Edge cases

- The first `println` compares `AppConfig.INSTANCE == AppConfig.INSTANCE`: a Singleton is always the same object, so it prints `true`.
- State survives between uses: after `setLanguage("vi")`, a new `Greeter` also prints `Xin chao`.
- Tests that run in any order can pass or fail depending on what an earlier test left in the instance.
- Passing the object in does not guarantee that only one exists; the code that creates it must do that.

## Worked example

**Problem.** Trace the first four lines of output.

1. `AppConfig.INSTANCE == AppConfig.INSTANCE` compares the one object with itself: `true`.
2. The language is `en`, so `greeter.greet()` prints `Hello`.
3. `setLanguage("vi")` changes the single shared object. `greeter.greet()` now prints `Xin chao`.
4. `new Greeter().greet()` is a new greeter, but it reads the same shared object, so it prints `Xin chao` too.

The last two lines use `PassedGreeter`. The first one gets a fresh `Settings` (`en`): `Hello`. The second gets a `Settings` set to `vi`: `Xin chao`. Each greeter has its own settings, so nothing leaks.

**Answer.** The six lines shown above.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does a Singleton guarantee?
2. How does a single-element `enum` give a Singleton?
3. Why did the new `Greeter` print `Xin chao`?
4. What is a hidden dependency?
5. How does passing `Settings` in help a test?
6. When is a Singleton a reasonable choice?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. One instance with one access point (Key terms).
2. Java creates the single constant once, so there is one object (Template code).
3. It reads the same shared object that was already changed (Edge cases).
4. A class uses something that does not appear in its constructor or parameters (Key terms).
5. A test creates its own `Settings` and nothing carries over between tests (When to use; Edge cases).
6. When one instance is a real rule and the object is created once and only read (When to use).
