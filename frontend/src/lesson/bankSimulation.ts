/**
 * The BankAccount of OOP 5 as pure functions (T-759). Amounts are whole cents
 * held in a BigInt so the range of Java's `long` is exact. A rejected action
 * is logged with its reason and leaves the balance unchanged.
 */

export const OPENING_CENTS = 1000n;
export const LONG_MAX = 9223372036854775807n;

export type BankAction = "deposit" | "withdraw";
export type RejectReason = "notPositive" | "overBalance" | "overflow";

export interface BankEntry {
  action: BankAction;
  amountCents: bigint;
  /** Null when the action was accepted. */
  rejected: RejectReason | null;
  balanceCents: bigint;
}

export interface BankState {
  balanceCents: bigint;
  history: BankEntry[];
}

export function openAccount(): BankState {
  return { balanceCents: OPENING_CENTS, history: [] };
}

function record(
  state: BankState,
  action: BankAction,
  amountCents: bigint,
  rejected: RejectReason | null,
  balanceCents: bigint,
): BankState {
  return {
    balanceCents,
    history: [
      ...state.history,
      { action, amountCents, rejected, balanceCents },
    ],
  };
}

/** `deposit`: refuse a non-positive amount or one that would overflow a long. */
export function deposit(state: BankState, amountCents: bigint): BankState {
  if (amountCents <= 0n) {
    return record(
      state,
      "deposit",
      amountCents,
      "notPositive",
      state.balanceCents,
    );
  }
  if (amountCents > LONG_MAX - state.balanceCents) {
    return record(
      state,
      "deposit",
      amountCents,
      "overflow",
      state.balanceCents,
    );
  }
  return record(
    state,
    "deposit",
    amountCents,
    null,
    state.balanceCents + amountCents,
  );
}

/** `withdraw`: refuse a non-positive amount or more than the balance. */
export function withdraw(state: BankState, amountCents: bigint): BankState {
  if (amountCents <= 0n) {
    return record(
      state,
      "withdraw",
      amountCents,
      "notPositive",
      state.balanceCents,
    );
  }
  if (amountCents > state.balanceCents) {
    return record(
      state,
      "withdraw",
      amountCents,
      "overBalance",
      state.balanceCents,
    );
  }
  return record(
    state,
    "withdraw",
    amountCents,
    null,
    state.balanceCents - amountCents,
  );
}

export function reset(): BankState {
  return openAccount();
}

/** Whole-number text to cents, or null when it is not a whole number in range. */
export function parseCents(text: string): bigint | null {
  const trimmed = text.trim();
  if (!/^-?\d{1,19}$/.test(trimmed)) return null;
  const value = BigInt(trimmed);
  return value > LONG_MAX || value < -LONG_MAX ? null : value;
}
