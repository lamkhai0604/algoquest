# The Decorator Pattern

## Learning objectives

- State the problem a decorator solves: adding optional behavior without a subclass for every combination.
- Write decorators that implement the same interface as the object they wrap and call it inside.
- Stack decorators and predict how the order changes the result.
- Tell a decorator from an adapter and a facade.

### Key terms

- **Decorator.** A class that implements an interface, holds another object of the same interface, and adds behavior before or after forwarding to it.
- **Component.** The shared interface, here `Message`.
- **Concrete component.** The plain object that does the basic work, here `PlainMessage`.
- **Wrapping.** Holding another object in a field and calling it from your own method.
- **Stacking.** Wrapping a decorator in another decorator. The outermost one is called first.
- **Structural pattern.** A pattern about how classes and objects are put together.

## Problem hook

A build system sends messages: "build passed". Some channels need the text cut to five characters, some need brackets, some need both. With subclasses you would write `CutMessage`, `BracketMessage`, `CutBracketMessage` and `BracketCutMessage`, and every new option doubles the list.

A decorator is a small wrapper that does one thing and has the same interface as what it wraps. You pick the wrappers you want when you build the object, and you can combine them in any order.

## Intuition

A plain coffee can get milk, then a sprinkle of cocoa, then a lid. Each addition is a layer around the cup, and you still drink from the same cup. You choose the layers; nobody builds a separate "coffee with milk and cocoa" machine.

Each decorator is one layer. The order in which you add the layers is part of the result.

## When to use

- You want to add behavior to single objects, not to the whole class.
- Behavior can be combined in many ways, so subclasses for every combination would explode.
- Clients should keep using the same interface, without knowing how many layers are around it.

Do not use it when:

- There is only one fixed combination: a plain class is simpler.
- The wrapped class has many methods and the decorator would forward every one by hand.
- You need to change the interface: that is an adapter.
- Code checks the runtime type of an object (with `instanceof` or `getClass()`): a wrapper is a different object of a different class.

| Pattern | Interface of the wrapper | Purpose |
|---|---|---|
| Decorator | Same as the wrapped object | Add behavior |
| Adapter | Different: it converts | Make it fit |
| Facade | New and simpler, for a group of classes | Give a simple entry |

The same Java idea of "an object holds another object" appears in all three. The question you ask tells them apart.

## Template code

```java
interface Message {
    String text();
}

class PlainMessage implements Message {
    private final String text;

    PlainMessage(String text) {
        this.text = text;
    }

    public String text() {
        return text;
    }
}

class Cut implements Message {
    private final Message inner;

    Cut(Message inner) {
        this.inner = inner;
    }

    public String text() {
        String t = inner.text();
        return t.length() > 5 ? t.substring(0, 5) : t;
    }
}

class Bracket implements Message {
    private final Message inner;

    Bracket(Message inner) {
        this.inner = inner;
    }

    public String text() {
        return "[" + inner.text() + "]";
    }
}

public class Main {
    public static void main(String[] args) {
        Message base = new PlainMessage("build passed");
        System.out.println(base.text());
        System.out.println(new Cut(base).text());
        System.out.println(new Bracket(new Cut(base)).text());
        System.out.println(new Cut(new Bracket(base)).text());
    }
}
```

Output:

```text
build passed
build
[build]
[buil
```

`Message` is the shared interface and `PlainMessage` is the basic object. `Cut` and `Bracket` each hold a `Message` and implement `Message`, so a decorator can wrap a plain message or another decorator. `new Bracket(new Cut(base))` cuts first (inside) and brackets second (outside), so the result is `[build]`. `new Cut(new Bracket(base))` brackets first, giving `[build passed]`, and then cuts to five characters: `[buil`. The same two decorators in a different order give different text.

## Complexity

Each layer adds one method call and a little work, so the cost grows with the number of layers. With a handful of layers this is negligible.

The main cost is readability: a long stack is hard to debug, because you must read from the outside in. Each decorator should do one clear thing so that the stack reads like a recipe.

## Common mistakes

- Building a decorator that changes the interface. Then it is not a decorator, and clients need to be changed.
- Forgetting to call the wrapped object, so the inner behavior is lost.
- Expecting any order to give the same result. Cutting then bracketing is not the same as bracketing then cutting.
- Making one decorator do many things, which brings back the combination problem.
- Using a decorator when a plain `if` or a parameter would be simpler.

## Edge cases

- A message of five characters or fewer passes through `Cut` unchanged, so `Cut` returns at most five characters, not always five.
- `length()` and `substring` count UTF-16 code units. Five units are five letters for this ASCII text, but with emoji or other characters outside the basic range, a cut can split one character in half.
- Wrapping with no decorator at all gives the plain message: `build passed`.
- The same decorator can be used twice: `new Cut(new Cut(base))` still gives `build`.
- A decorator can wrap another decorator, because both are `Message`; that is what makes stacking possible.

## Worked example

**Problem.** Work out the last two lines of output.

1. `base.text()` is `build passed`.
2. `new Bracket(new Cut(base)).text()`: the outer `Bracket` asks the inner `Cut`; `Cut` asks `base` and gets `build passed`, then keeps the first five characters, `build`; `Bracket` adds `[` and `]`: `[build]`.
3. `new Cut(new Bracket(base)).text()`: the outer `Cut` asks the inner `Bracket`; `Bracket` asks `base` and returns `[build passed]`; `Cut` keeps the first five characters: `[buil`.

**Answer.** `[build]` and `[buil`. The order of the layers changed the result.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. What problem does a decorator solve?
2. What interface does a decorator implement?
3. Why can decorators be stacked?
4. Why do `[build]` and `[buil` differ?
5. How is a decorator different from an adapter?
6. When is a decorator not worth using?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. Adding optional behavior without a subclass for every combination (Problem hook).
2. The same interface as the object it wraps (Key terms).
3. A decorator is itself a `Message`, so it can wrap another decorator (Edge cases).
4. The layers ran in a different order: the outermost layer is applied last (Template code; Worked example).
5. A decorator keeps the interface and adds behavior; an adapter changes the interface (When to use).
6. When there is one fixed combination, or the wrapped class is too large to forward by hand (When to use).
