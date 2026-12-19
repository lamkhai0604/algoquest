# The Command Pattern

## Learning objectives

- State the problem a command solves: actions that must be stored, queued or undone.
- Write a `Command` interface with `execute` and `undo`, and a concrete command that works on a receiver.
- Keep a history of commands to support undo.
- Explain why undo needs the command to remember what it changed.

### Key terms

- **Command.** An object that represents one action and knows how to run it (`execute`) and, if needed, reverse it (`undo`).
- **Receiver.** The object the command works on, here `Document`.
- **Invoker.** The object that runs commands and keeps the history, here `Editor`.
- **History.** A stack of the commands that have run, most recent on top.
- **Undo.** Reversing the effect of the last command by using what that command remembers.
- **Behavioral pattern.** A pattern about how objects share work and communicate.

## Problem hook

A text editor appends text. Users want Undo. If the editor calls `doc.text.append("Hello")` directly, nothing in that design remembers what was done, so there is nothing to reverse. Without some record of each action, you also could not queue or replay them.

A command turns each action into an object: `AppendCommand(doc, "Hello")`. The editor runs it, then keeps it on a stack. Undo pops the last command and asks it to reverse itself.

## Intuition

A restaurant order slip. The waiter does not shout to the kitchen; he writes the order on a slip. The slip can wait in a queue, be passed around, or be cancelled, because the action now exists as a thing.

A command is the slip. The kitchen (the receiver) does the work when the slip is run.

## When to use

- You need undo or redo.
- You want to put actions in a queue, log them, or run them later.
- The code that asks for an action should not need to know how it is done.

Do not use it when:

- The action is a simple one-off call that nobody will undo, queue or log: a plain method call is clearer.
- The action cannot be reversed and you need undo: first decide what undo means for it.
- You only need to choose between algorithms: that is a strategy.

| | Command | Strategy |
|---|---|---|
| Object represents | One action, with its data | One way to do a job |
| Usually lives | Until the action is run or undone | As long as the context uses it |
| Typical use | Undo, queue, log | Swap the algorithm |

## Template code

```java
import java.util.ArrayDeque;
import java.util.Deque;

class Document {
    final StringBuilder text = new StringBuilder();
}

interface Command {
    void execute();

    void undo();
}

class AppendCommand implements Command {
    private final Document doc;
    private final String added;

    AppendCommand(Document doc, String added) {
        this.doc = doc;
        this.added = added;
    }

    public void execute() {
        doc.text.append(added);
    }

    public void undo() {
        doc.text.setLength(doc.text.length() - added.length());
    }
}

class Editor {
    private final Deque<Command> history = new ArrayDeque<>();

    void run(Command command) {
        command.execute();
        history.push(command);
    }

    void undo() {
        if (!history.isEmpty()) {
            history.pop().undo();
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Document doc = new Document();
        Editor editor = new Editor();
        editor.run(new AppendCommand(doc, "Hello"));
        editor.run(new AppendCommand(doc, ", world"));
        System.out.println(doc.text);
        editor.undo();
        System.out.println(doc.text);
        editor.undo();
        editor.undo();
        System.out.println("[" + doc.text + "]");
    }
}
```

Output:

```text
Hello, world
Hello
[]
```

`Command` has `execute` and `undo`. `AppendCommand` keeps the document and the text it added. `execute` appends the text; `undo` removes exactly that many characters from the end. `Editor` runs each command and pushes it on a stack. After two commands the text is `Hello, world`. The first `undo` pops `AppendCommand(", world")`, leaving `Hello`. The second removes `Hello`, leaving an empty text. The third `undo` finds the stack empty and does nothing, so the final print shows `[]`.

## Complexity

Running a command costs the action itself plus a push on the stack. Undo costs the reverse action. For `AppendCommand`, appending copies the added text (and growing the buffer can sometimes copy the existing text too), while undo only shortens the length, which is cheap. Pushing and popping on an `ArrayDeque` are amortized O(1).

The history grows with each command, so a long session needs a limit or a way to drop old commands. Undo is correct only if each command can truly reverse its own effect.

## Common mistakes

- A command that does not remember what it needs to undo, such as the old value it replaced.
- Undoing in the wrong order. The history must be a stack: last in, first out.
- Calling `undo` on an empty history without a check. Here the editor checks `isEmpty()`.
- Putting the whole program logic in commands instead of the receiver. A command should call the receiver.
- Creating commands for actions that never need undo, queue or log.

## Edge cases

- Undo on an empty history does nothing, as the third `undo` shows.
- Undo removes exactly the added length, so appending an empty string and undoing it changes nothing.
- A new command after an undo goes on the stack on top of the earlier ones. A second stack is one common way to support redo; a history list with a cursor is another.
- If something other than commands changes the document, the undo history no longer matches the text.

## Worked example

**Problem.** Trace `main`.

1. Run `AppendCommand(doc, "Hello")`: text is `Hello`; history holds one command.
2. Run `AppendCommand(doc, ", world")`: text is `Hello, world`; history holds two. `println` shows `Hello, world`.
3. `undo()`: pop the second command, remove 7 characters (`, world` has 7): text `Hello`. `println` shows `Hello`.
4. `undo()`: pop the first command, remove 5 characters: text is empty.
5. `undo()`: the history is empty, nothing happens.
6. `println("[" + doc.text + "]")` shows `[]`.

**Answer.** `Hello, world`, `Hello` and `[]`.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What does a command object represent?
2. What two methods does `Command` have?
3. Why does `AppendCommand` keep the added text?
4. Why is the history a stack?
5. What happens on `undo` with an empty history?
6. When is a command not worth using?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. One action, stored as an object (Key terms).
2. `execute` and `undo` (Template code).
3. To remove exactly what it added when it is undone (Template code; Common mistakes).
4. The most recent command must be undone first (Common mistakes).
5. Nothing happens, because the editor checks that the history is not empty (Edge cases).
6. When an action is a simple call that no one will undo, queue or log (When to use).
