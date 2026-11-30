# Capstone: An Extensible Task Manager

## Learning objectives

- Combine classes, interfaces, composition, a factory, a strategy and an observer in one small program.
- Explain which class has which responsibility and why the dependencies point to interfaces.
- Add a new export format, a new ordering and a new listener without editing `TaskManager` (a factory line excepted).
- Read a test run that checks the manager's behavior with a recording listener.
- Review the design against cohesion, coupling and SOLID from Module 3.

### Key terms

- **Capstone.** A final project that uses the ideas of the whole course together.
- **Extensibility.** How easily new behavior can be added without changing working code.
- **Manager class.** A class that coordinates other objects, here `TaskManager`, without doing every job itself.
- **Recording listener.** A test listener that stores every event so a test can check them.
- **Responsibility.** One job of a class: `Task` holds data, `TaskManager` coordinates, `Exporter` formats.
- **Extension point.** A place where new behavior plugs in: `TaskOrder`, `TaskListener`, `Exporter`.
- **Design review.** Reading a design and asking whether classes have one job and depend on interfaces.
- **Trade-off.** The extra interfaces and classes cost reading time. They pay off when new behavior is likely.

## Problem hook

You now know encapsulation, inheritance, interfaces, composition, SOLID, testing and three patterns. A capstone shows that they are not separate topics. A task manager must add and complete tasks, order them, export them in several formats and tell other parts of a program when something changes. The test of the design is a change request: "add a new export, a new order, a new reaction". How many existing classes must you edit?

The answer for a good design is none, or one small line. This lesson reads one such design and shows where each earlier idea appears.

## Intuition

A kitchen with standard sockets lets you add a blender, a kettle or a mixer without rewiring. The design work was done once: sockets (interfaces) and a safe circuit (the manager).

The task manager has three sockets: how tasks are ordered, how they are exported, and who listens to changes. New devices plug in; the wiring stays.

## When to use

- You are designing a small system that will grow by variations (formats, rules, reactions).
- You must explain a design in an interview: classes, responsibilities, extension points.
- You want to check that an earlier design obeys cohesion, coupling and SOLID.
- You want an example to adapt to your own project.

## Template code

The complete program has about 190 lines; the full source is in the worked example. The classes and their jobs are:

```text
class Task                 data of one task (id, title, priority, done)
interface TaskOrder        how tasks are ordered          (Strategy)
  ByPriority, ByTitle
interface TaskListener     who hears about changes        (Observer)
  RecordingListener
interface Exporter         how tasks are written out      (Factory product)
  TextExporter, CsvExporter
class ExporterFactory      chooses the exporter by name   (Factory)
class TaskManager          adds, completes, sorts, exports, publishes events

TaskManager o-- Task              (aggregation: the manager keeps tasks)
TaskManager --> TaskOrder         (uses one strategy)
TaskManager --> TaskListener      (publishes to many)
ExporterFactory ..> Exporter      (creates)
```

The manager names no concrete listener or exporter, and the only concrete order it names is the default `ByPriority`; the factory names the exporters. The tests use a `RecordingListener` and `check` as in OOP 20.

## Complexity

`add` appends a task (amortized constant time) and then calls each listener, so listener work adds to its cost; `complete` scans the tasks, so it takes time proportional to their number, plus listener work; `sorted` uses the insertion loop from OOP 22, up to about `n²` comparisons, and copies each task once; `export` sorts and then writes each task once. For a personal task list of a few hundred items these costs are small.

The design cost is the number of types: about a dozen small interfaces and classes (eleven in this program) for a program that could be one class. The reward is the cheap changes shown in the worked example.

## Common mistakes

- Adding every pattern to every program. Use a pattern when a variation is likely, not to look sophisticated.
- Letting `TaskManager` create concrete orders or listeners itself, which would couple it to them.
- Skipping tests for rejected cases such as completing a task twice.
- Exposing the internal list of tasks, or handing out the `Task` objects it keeps. Callers could change the manager's data behind its back and skip the events. Here `add` returns only the id and `sorted` returns copies.
- Writing a long class diagram that no one reads. Keep it to the classes that matter.

## Edge cases

- Completing a task that is already done returns `false` and publishes no event.
- Completing an unknown id returns `false`.
- An unknown export format falls back to the text exporter in this version; a stricter design could return an unsupported object as in OOP 21.
- With no listeners, events are published to nobody and nothing breaks.

## Worked example

**Problem.** Read the program, then plan three changes without editing `TaskManager`.

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    private final int id;
    private final String title;
    private final int priority;
    private boolean done;

    Task(int id, String title, int priority) {
        this.id = id;
        this.title = title;
        this.priority = priority;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    int getPriority() {
        return priority;
    }

    boolean isDone() {
        return done;
    }

    void markDone() {
        done = true;
    }

    Task copy() {
        Task result = new Task(id, title, priority);
        result.done = done;
        return result;
    }
}

interface TaskOrder {
    boolean before(Task a, Task b);
}

class ByPriority implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.getPriority() < b.getPriority();
    }
}

class ByTitle implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.getTitle().compareTo(b.getTitle()) < 0;
    }
}

interface TaskListener {
    void onEvent(String event);
}

class RecordingListener implements TaskListener {
    final List<String> events = new ArrayList<>();

    public void onEvent(String event) {
        events.add(event);
    }
}

interface Exporter {
    String export(List<Task> tasks);
}

class TextExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append(t.isDone() ? "[x] " : "[ ] ").append(t.getTitle()).append("\n");
        }
        return out.toString().trim();
    }
}

class CsvExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder("id,title,priority,done");
        for (Task t : tasks) {
            out.append("\n").append(t.getId()).append(",").append(t.getTitle()).append(",")
                .append(t.getPriority()).append(",").append(t.isDone());
        }
        return out.toString();
    }
}

class ExporterFactory {
    static Exporter create(String format) {
        if (format.equals("csv")) {
            return new CsvExporter();
        }
        return new TextExporter();
    }
}

class TaskManager {
    private final List<Task> tasks = new ArrayList<>();
    private final List<TaskListener> listeners = new ArrayList<>();
    private TaskOrder order = new ByPriority();
    private int nextId = 1;

    void addListener(TaskListener listener) {
        listeners.add(listener);
    }

    void setOrder(TaskOrder order) {
        this.order = order;
    }

    int add(String title, int priority) {
        Task task = new Task(nextId, title, priority);
        nextId = nextId + 1;
        tasks.add(task);
        publish("added " + task.getId());
        return task.getId();
    }

    boolean complete(int id) {
        for (Task task : tasks) {
            if (task.getId() == id && !task.isDone()) {
                task.markDone();
                publish("done " + id);
                return true;
            }
        }
        return false;
    }

    List<Task> sorted() {
        List<Task> result = new ArrayList<>();
        for (Task task : tasks) {
            int position = result.size();
            while (position > 0 && order.before(task, result.get(position - 1))) {
                position = position - 1;
            }
            result.add(position, task.copy());
        }
        return result;
    }

    String export(String format) {
        return ExporterFactory.create(format).export(sorted());
    }

    private void publish(String event) {
        for (TaskListener listener : listeners) {
            listener.onEvent(event);
        }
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
        TaskManager manager = new TaskManager();
        RecordingListener recorder = new RecordingListener();
        manager.addListener(recorder);
        manager.add("Write report", 2);
        manager.add("Call Ann", 3);
        manager.add("Plan week", 1);
        check("events after adds", "[added 1, added 2, added 3]", recorder.events.toString());
        check("complete existing", true, manager.complete(2));
        check("complete twice", false, manager.complete(2));
        check("complete unknown", false, manager.complete(9));
        check("rejected calls publish nothing", "[added 1, added 2, added 3, done 2]", recorder.events.toString());
        check("event for done", "done 2", recorder.events.get(3));
        check("text by priority", "[ ] Plan week\n[ ] Write report\n[x] Call Ann", manager.export("text"));
        manager.setOrder(new ByTitle());
        check("text by title", "[x] Call Ann\n[ ] Plan week\n[ ] Write report", manager.export("text"));
        check("csv header", "id,title,priority,done", manager.export("csv").split("\n")[0]);
        manager.sorted().get(1).markDone();
        check("a copy cannot bypass the manager", "[ ] Plan week", manager.export("text").split("\n")[1]);
        System.out.println(failures + " failures");
        System.out.println(manager.export("csv"));
    }
}
```

Output:

```text
PASS events after adds
PASS complete existing
PASS complete twice
PASS complete unknown
PASS rejected calls publish nothing
PASS event for done
PASS text by priority
PASS text by title
PASS csv header
PASS a copy cannot bypass the manager
0 failures
id,title,priority,done
2,Call Ann,3,true
3,Plan week,1,false
1,Write report,2,false
```

The test run adds three tasks and checks the events `added 1`, `added 2`, `added 3`. It completes task 2 once (accepted, event `done 2`), then twice and for an unknown id (both `false`), and checks that the recorder still holds exactly four events. It checks the text export ordered by priority, switches the strategy to `ByTitle` and checks the new order, and checks the CSV header. It then marks a task done on a copy returned by `sorted()` and checks that the manager's own task is unchanged. The last lines show the CSV, ordered by title.

**Three changes.**

1. A new order, `PriorityDescending implements TaskOrder`: one new class, used with `setOrder`. No edit to `TaskManager`.
2. A new listener, `ConsoleListener implements TaskListener`: one new class, registered with `addListener`. No edit to `TaskManager`.
3. A new export, `JsonExporter implements Exporter`: one new class and one line in `ExporterFactory`. No edit to `TaskManager`.

**Answer.** Each change adds a class and edits at most one factory line. That is the evidence that the design is extensible.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Name the three extension points of the task manager and the pattern each one uses.
2. Which class decides the concrete exporter, and why is it not `TaskManager`?
3. What does the test `complete twice` prove, and what event is published for it?
4. How many existing classes change when you add a `PriorityDescending` order?
5. Which Module 3 principles does the design follow, and where?
6. Name one place where the design may be more complicated than needed for a tiny program.

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Ordering (Strategy, `TaskOrder`), reactions (Observer, `TaskListener`) and export formats (Factory, `Exporter`) (Template code).
2. `ExporterFactory`; keeping creation out of the manager keeps it independent of concrete exporters (Template code; OOP 21).
3. A done task cannot be completed again: the call returns `false` and no event is published; the test checks the whole event list to show it (Worked example).
4. None; you add a class and call `setOrder` (Worked example).
5. SRP: each class has one job; OCP: new behavior is a new class; DIP: the manager depends on the listener and exporter interfaces and on `TaskOrder`; the only concrete class it names is the default `ByPriority`, which a composition root could inject instead (Worked example; OOP 18).
6. For a personal list with one format and one order, three interfaces and a factory add reading cost (Complexity).
