# The Observer Pattern

## Learning objectives

- Describe the Observer pattern: a publisher notifies subscribers without knowing who they are.
- Write a listener interface and two listener classes.
- Subscribe and unsubscribe listeners at run time.
- Predict which events each listener receives.
- Name two risks: changing the list while notifying, and forgetting to unsubscribe.

### Key terms

- **Observer pattern.** A publisher keeps a list of listeners and tells all of them when something happens.
- **Publisher (subject).** The object whose changes others care about, here `Board`.
- **Listener (observer).** An object that wants to be told about events, here anything that implements `TaskListener`.
- **Event.** A message describing what happened, such as `added Write`.
- **Subscribe.** Registering a listener with `addListener`.
- **Unsubscribe.** Removing a listener with `removeListener`. It receives no more events.
- **Loose coupling.** The board knows only the `TaskListener` interface, not what the listeners do.
- **Push.** The publisher sends the event to the listeners, instead of the listeners asking repeatedly.

## Problem hook

A board of tasks must write a log line when a task is added, update a counter on a dashboard, and later send an alert. If the board calls the logger, the counter and the alerting code directly, it depends on all of them and must be edited for each new reaction.

Observer reverses this. The board only keeps a list of listeners and tells each of them "something happened". New reactions are new listener classes, and the board never changes.

## Intuition

A newsletter: the publisher sends each issue to a mailing list. Readers can join or leave, and the publisher does not write a different program for each reader. The publisher only needs the list and the promise that each reader can receive an issue.

The board is the publisher, the listeners are readers, and `addListener` and `removeListener` are join and leave.

## When to use

- Several parts of a program must react when one thing changes.
- The publisher should not know who reacts or how many there are.
- Reactions will be added or removed over time.
- You want the publisher and the reactions to be tested separately.

## Template code

```java
import java.util.ArrayList;
import java.util.List;

interface TaskListener {
    void onEvent(String event);
}

class Board {
    private final List<String> tasks = new ArrayList<>();
    private final List<TaskListener> listeners = new ArrayList<>();

    void addListener(TaskListener listener) {
        listeners.add(listener);
    }

    void removeListener(TaskListener listener) {
        listeners.remove(listener);
    }

    void add(String title) {
        tasks.add(title);
        publish("added " + title);
    }

    void complete(String title) {
        if (tasks.remove(title)) {
            publish("completed " + title);
        }
    }

    private void publish(String event) {
        for (TaskListener listener : listeners) {
            listener.onEvent(event);
        }
    }
}

class LogListener implements TaskListener {
    public void onEvent(String event) {
        System.out.println("log: " + event);
    }
}

class CountListener implements TaskListener {
    int count = 0;

    public void onEvent(String event) {
        count = count + 1;
    }
}

public class Main {
    public static void main(String[] args) {
        Board board = new Board();
        LogListener log = new LogListener();
        CountListener counter = new CountListener();
        board.addListener(log);
        board.addListener(counter);
        board.add("Write");
        board.add("Call");
        board.removeListener(log);
        board.complete("Write");
        board.complete("Missing");
        System.out.println(counter.count);
    }
}
```

Output:

```text
log: added Write
log: added Call
3
```

`Board` is the publisher. It keeps `TaskListener` objects and calls `onEvent` on each in `publish`. `LogListener` prints, `CountListener` counts. After `removeListener(log)` the logger hears nothing more. The counter received three events: `added Write`, `added Call` and `completed Write`. Completing a task that is not on the board (`Missing`) publishes nothing.

## Complexity

Publishing an event takes time proportional to the number of listeners, because each is called once. With `k` listeners and `n` events the cost is about `n × k` calls.

A slow listener slows the publisher, because the calls happen one after another on the same thread. The publisher should not assume anything about what a listener does, and listeners should be quick and must not change the listener list while an event is being delivered.

## Common mistakes

- Calling listeners by their concrete class inside the publisher, which removes the benefit of the pattern.
- Changing the listener list inside `onEvent` while `publish` is looping. This can throw an exception or skip a listener.
- Registering the same listener twice and removing it once: `remove` deletes only the first match, so it still receives events. Register each listener once, or remove it as often as you added it.
- Forgetting to remove a listener that is no longer needed. The board still holds a reference to it, so the object stays alive and keeps receiving events.
- Relying on the order in which listeners are called. This `Board` calls them in registration order, but a design should not depend on it.
- Sending events for changes that did not happen, such as `completed Missing`.

## Edge cases

- No listeners: `publish` does nothing and the board still works.
- The same listener added twice receives each event twice.
- Removing a listener that was never added does nothing in this code.
- A listener that throws would stop the loop; real systems protect against it (exceptions come later).

## Worked example

**Problem.** Trace the events and the final count.

| Call                  | Event published         | Log prints   | Counter |
| --------------------- | ----------------------- | ------------ | ------- |
| `add("Write")`        | `added Write`           | yes          | 1       |
| `add("Call")`         | `added Call`            | yes          | 2       |
| `removeListener(log)` | none                    |              | 2       |
| `complete("Write")`   | `completed Write`       | no (removed) | 3       |
| `complete("Missing")` | none (not on the board) |              | 3       |

**Answer.** The log prints two lines and the counter ends at `3`. The board never mentions `LogListener` or `CountListener`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does the publisher know about its listeners?
2. How does a listener start and stop receiving events?
3. Why does the log print only two lines in the template?
4. Why is the counter 3 and not 4?
5. What can go wrong if a listener changes the listener list during `publish`?
6. Why can forgetting to unsubscribe be a problem?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Only that they implement `TaskListener` and have `onEvent` (Key terms; Template code).
2. With `addListener` and `removeListener` (Template code).
3. The logger was removed before the third event (Worked example).
4. `complete("Missing")` publishes nothing, so only three events were sent (Worked example).
5. The loop may skip a listener or throw an exception (Common mistakes).
6. The publisher keeps a reference, so the listener stays alive and keeps receiving events (Common mistakes).
