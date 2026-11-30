# The Strategy Pattern

## Learning objectives

- Describe the Strategy pattern: a family of interchangeable algorithms behind one interface.
- Replace a type-testing chain with a strategy object held by a context.
- Swap the strategy while the program runs.
- Write two strategies for ordering tasks and use them with one `TaskList`.
- Say when a strategy is too much and a plain method is enough.

### Key terms

- **Strategy.** A pattern that puts each variation of an algorithm in its own class behind one interface.
- **Strategy interface.** The contract all variants implement, here `TaskOrder.before(a, b)`.
- **Concrete strategy.** One variant, such as `ByPriority` or `ByTitle`.
- **Context.** The class that uses a strategy without knowing which one it has, here `TaskList`.
- **Runtime swap.** Replacing the strategy while the program runs with `setOrder`.
- **Comparator.** Java's built-in version of this idea for ordering. The lesson writes its own small interface so the pattern is visible.
- **Insertion.** Placing each new item at the right position in a result list.
- **Family of algorithms.** Several ways to do the same job, such as several orderings.

## Problem hook

A task list must show tasks sorted by priority on one screen and by title on another, and a new screen wants sorting by due date. If the sort method contains `if (mode.equals("priority")) ... else if (mode.equals("title")) ...`, every new ordering edits it, and the sorting code and the rules for each ordering are tangled together.

Strategy gives each ordering its own small class with one method, `before(a, b)`. The list holds one of them, uses it, and can switch to another with one call.

## Intuition

A navigation app offers fastest, shortest and scenic routes. The app does not rewrite itself for each; it asks the chosen routing method for a path. You can switch the method at any time and the rest of the app keeps working.

The routing methods are strategies, and the app is the context.

## When to use

- There are several ways to do one job and the choice may change at run time.
- A long chain of `if / else if` chooses between algorithms.
- You want to add a new variant without touching the code that uses it (OOP 18, OCP).
- You want to test each variant separately.

## Template code

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    final String title;
    final int priority;

    Task(String title, int priority) {
        this.title = title;
        this.priority = priority;
    }
}

interface TaskOrder {
    boolean before(Task a, Task b);
}

class ByPriority implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.priority < b.priority;
    }
}

class ByTitle implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.title.compareTo(b.title) < 0;
    }
}

class TaskList {
    private final List<Task> tasks = new ArrayList<>();
    private TaskOrder order;

    TaskList(TaskOrder order) {
        this.order = order;
    }

    void setOrder(TaskOrder order) {
        this.order = order;
    }

    void add(Task task) {
        tasks.add(task);
    }

    List<Task> sorted() {
        List<Task> result = new ArrayList<>();
        for (Task task : tasks) {
            int position = result.size();
            while (position > 0 && order.before(task, result.get(position - 1))) {
                position = position - 1;
            }
            result.add(position, task);
        }
        return result;
    }
}

public class Main {
    static String titles(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append(t.title).append(" ");
        }
        return out.toString().trim();
    }

    public static void main(String[] args) {
        TaskList list = new TaskList(new ByPriority());
        list.add(new Task("Write", 2));
        list.add(new Task("Call", 3));
        list.add(new Task("Plan", 1));
        System.out.println(titles(list.sorted()));
        list.setOrder(new ByTitle());
        System.out.println(titles(list.sorted()));
    }
}
```

Output:

```text
Plan Write Call
Call Plan Write
```

`TaskList` is the context: it holds a `TaskOrder` and uses it in `sorted()`. `ByPriority` orders by the number (Plan 1, Write 2, Call 3). After `setOrder(new ByTitle())` the same list is ordered alphabetically (Call, Plan, Write). The sorting loop did not change; only the strategy did.

## Complexity

Each call to `before` takes constant time. The insertion loop compares each new task with the ones already placed, so sorting `n` tasks takes up to about `n²` comparisons in the worst case (each title comparison can itself look at a long shared prefix, so the work is about `n²` times the title length), fine for a screenful of tasks. For large lists the standard library sort with a `Comparator` is the right choice, and it uses the same idea.

The pattern adds one interface and one class per variant. Its value is that a new ordering is one new class and no edit to `TaskList`.

## Common mistakes

- Writing a strategy interface with many unrelated methods. Each strategy should do one job.
- Putting the choice of strategy inside the context with an `if` chain, which brings the chain back.
- Letting a strategy keep state that is shared between lists without meaning to.
- Using Strategy for two variants that never change. A parameter or a simple method is clearer.
- Forgetting to give the context a default strategy, so `order` is `null` when `sorted()` runs.

## Edge cases

- An empty list returns an empty result and never calls the strategy.
- Two tasks equal under the order keep their original relative order here, because the loop inserts after equal items.
- A strategy may be shared by many lists when it keeps no state.
- Setting the order to `null` makes `sorted()` fail as soon as two tasks must be compared (a list of 0 or 1 tasks sorts without a comparison); real code would reject it.

## Worked example

**Problem.** Trace `sorted()` for the tasks Write (2), Call (3), Plan (1) with `ByPriority`.

1. Start with an empty result. `Write` goes in: `[Write]`.
2. `Call` (3): is 3 before 2? No. It stays at the end: `[Write, Call]`.
3. `Plan` (1): is 1 before 3? Yes, move left. Is 1 before 2? Yes, move left. Position 0: `[Plan, Write, Call]`.
4. Switch to `ByTitle`: Write; Call goes before Write (C < W): `[Call, Write]`; Plan goes after Call and before Write (P < W): `[Call, Plan, Write]`.

**Answer.** `Plan Write Call`, then `Call Plan Write`. One loop produced both results because the comparison was supplied by the strategy.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does a strategy replace in the code?
2. Which class is the context, and which are the strategies?
3. How is the strategy changed while the program runs?
4. Why is adding a new ordering an example of the Open/Closed Principle?
5. What would happen to `sorted()` if `order` were `null`?
6. When is a plain method a better choice than Strategy?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. A chain of conditions that picks between algorithms (Hook; Key terms).
2. `TaskList` is the context; `ByPriority` and `ByTitle` are strategies (Template code).
3. By calling `setOrder` with another strategy object (Template code).
4. A new ordering is a new class that implements `TaskOrder`, and `TaskList` is not edited (Worked example; OOP 18).
5. It would throw a `NullPointerException` when `before` is called (Edge cases; Common mistakes).
6. When there are only a couple of stable variants and no need to swap them (Common mistakes).
