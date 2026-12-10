import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setLocale } from "../i18n";
import { SystemDesignLab } from "./SystemDesignLab";
import { systemDesignLabFor } from "./systemDesignLabs";

function next() {
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
}

function finish() {
  next();
  next();
  next();
}

afterEach(() => {
  cleanup();
  setLocale("en");
  vi.useRealTimers();
});

describe("System Design labs", () => {
  it("maps only the three pilot levels", () => {
    expect(
      Array.from({ length: 26 }, (_, index) => index + 28).filter(
        systemDesignLabFor,
      ),
    ).toEqual([30, 31, 34]);
    const { container } = render(<SystemDesignLab level={53} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows stale reads before overselling and only one approval with an atomic update", () => {
    render(<SystemDesignLab level={31} />);
    next();
    expect(screen.getAllByText("Read 1 item")).toHaveLength(2);
    next();
    next();
    expect(screen.getAllByText("Approved")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Atomic update" }));
    expect(screen.getByRole("status")).toHaveTextContent("Step 1/4");
    finish();
    expect(screen.getAllByText("Approved")).toHaveLength(1);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next step" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    expect(screen.getByRole("status")).toHaveTextContent("Step 3/4");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("status")).toHaveTextContent("Step 1/4");
  });

  it("visits the origin only on the cache miss path", () => {
    render(<SystemDesignLab level={30} />);
    finish();
    expect(screen.getByText("1 read")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Warm cache" }));
    finish();
    expect(screen.getByText("0 reads")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No origin read");
  });

  it("accounts for all jobs in queued and bounded scenarios", () => {
    render(<SystemDesignLab level={34} />);
    finish();
    expect(screen.getByText("4 processed")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Capacity: 2 jobs" }));
    next();
    expect(screen.getByText("2 accepted · 2 rejected")).toBeInTheDocument();
    next();
    next();
    expect(screen.getByText("2 processed")).toBeInTheDocument();
    expect(screen.getByText("2 rejected")).toBeInTheDocument();
  });

  it("pauses playback, resets on variant changes, and ends at its last step", () => {
    vi.useFakeTimers();
    render(<SystemDesignLab level={31} />);
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Step 2/4");
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Step 2/4");
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    fireEvent.click(screen.getByRole("button", { name: "Atomic update" }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Step 1/4");
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    for (let step = 0; step < 3; step++)
      act(() => {
        vi.advanceTimersByTime(1500);
      });
    expect(screen.getByRole("button", { name: "Replay" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(screen.getByRole("status")).toHaveTextContent("Step 1/4");
  });

  it("localizes scene labels and controls into Vietnamese", () => {
    setLocale("vi");
    render(<SystemDesignLab level={31} />);
    expect(
      screen.getByRole("heading", { name: "Hai người mua món cuối" }),
    ).toBeInTheDocument();
    const controls = screen.getByRole("group", { name: "Điều khiển mô phỏng" });
    fireEvent.click(
      within(controls).getByRole("button", { name: "Bước tiếp" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Bước 2/4");
  });
});
