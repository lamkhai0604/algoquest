import { describe, expect, it } from "vitest";
import {
  LONG_MAX,
  deposit,
  openAccount,
  parseCents,
  reset,
  withdraw,
} from "./bankSimulation";

describe("BankAccount simulation", () => {
  it("follows the five calls of the OOP 5 walkthrough", () => {
    let s = openAccount();
    s = deposit(s, 500n);
    expect(s.balanceCents).toBe(1500n);
    s = withdraw(s, 2000n);
    expect(s.balanceCents).toBe(1500n);
    expect(s.history.at(-1)?.rejected).toBe("overBalance");
    s = withdraw(s, 300n);
    expect(s.balanceCents).toBe(1200n);
    s = deposit(s, -50n);
    expect(s.balanceCents).toBe(1200n);
    expect(s.history.map((e) => e.rejected)).toEqual([
      null,
      "overBalance",
      null,
      "notPositive",
    ]);
  });

  it("rejects zero and negative amounts without changing the balance", () => {
    const s = withdraw(deposit(openAccount(), 0n), -1n);
    expect(s.balanceCents).toBe(1000n);
    expect(s.history.map((e) => e.rejected)).toEqual([
      "notPositive",
      "notPositive",
    ]);
  });

  it("refuses a deposit that would pass the largest long value", () => {
    const full = deposit(openAccount(), LONG_MAX - 1000n);
    expect(full.balanceCents).toBe(LONG_MAX);
    const refused = deposit(full, 1n);
    expect(refused.balanceCents).toBe(LONG_MAX);
    expect(refused.history.at(-1)?.rejected).toBe("overflow");
  });

  it("allows withdrawing the whole balance", () => {
    expect(withdraw(openAccount(), 1000n).balanceCents).toBe(0n);
  });

  it("resets to the opening balance with an empty history", () => {
    const s = reset();
    expect(s.balanceCents).toBe(1000n);
    expect(s.history).toEqual([]);
  });

  it("parses whole numbers of cents only", () => {
    expect(parseCents(" 250 ")).toBe(250n);
    expect(parseCents("-5")).toBe(-5n);
    expect(parseCents("1.5")).toBeNull();
    expect(parseCents("")).toBeNull();
    expect(parseCents("abc")).toBeNull();
    expect(parseCents("9223372036854775808")).toBeNull();
  });
});
