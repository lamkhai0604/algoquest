import { useState } from "react";
import { useTranslation } from "../i18n";
import { Button, Card } from "../components";
import styles from "./Lesson.module.css";
import {
  deposit,
  openAccount,
  parseCents,
  reset,
  withdraw,
} from "./bankSimulation";
import type { BankState, RejectReason } from "./bankSimulation";

const REASON_KEYS: Record<
  RejectReason,
  "bankSim.notPositive" | "bankSim.overBalance" | "bankSim.overflow"
> = {
  notPositive: "bankSim.notPositive",
  overBalance: "bankSim.overBalance",
  overflow: "bankSim.overflow",
};

/**
 * A simulation of one BankAccount object that follows the rules of the Java
 * code in OOP 5 (T-759). It does not run Java: the rules are the same checks
 * written as plain functions, and it says so on the panel.
 */
export function BankAccountSimulation() {
  const { t } = useTranslation();
  const [state, setState] = useState<BankState>(openAccount);
  const [text, setText] = useState("500");
  const amount = parseCents(text);

  const run = (action: typeof deposit) => {
    if (amount !== null) setState((s) => action(s, amount));
  };

  return (
    <Card heading={t("bankSim.title")}>
      <p className={styles.simNote}>{t("bankSim.note")}</p>
      <p className={styles.simBalance} aria-live="polite">
        {t("bankSim.balance")}: <strong>{state.balanceCents.toString()}</strong>{" "}
        {t("bankSim.cents")}
      </p>
      <div className={styles.simControls}>
        <label className={styles.simField}>
          <span>{t("bankSim.amount")}</span>
          <input
            inputMode="numeric"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={amount === null}
          />
        </label>
        <Button disabled={amount === null} onClick={() => run(deposit)}>
          {t("bankSim.deposit")}
        </Button>
        <Button disabled={amount === null} onClick={() => run(withdraw)}>
          {t("bankSim.withdraw")}
        </Button>
        <Button variant="secondary" onClick={() => setState(reset())}>
          {t("bankSim.reset")}
        </Button>
      </div>
      {amount === null && (
        <p className={styles.simError}>{t("bankSim.invalid")}</p>
      )}
      <h4 className={styles.simHistoryTitle}>{t("bankSim.history")}</h4>
      {state.history.length === 0 ? (
        <p className={styles.simNote}>{t("bankSim.empty")}</p>
      ) : (
        <ol className={styles.simHistory} aria-label={t("bankSim.history")}>
          {[...state.history].reverse().map((entry, i) => (
            <li
              key={state.history.length - i}
              className={entry.rejected ? styles.simRejected : styles.simOk}
            >
              <span>
                {t(
                  entry.action === "deposit"
                    ? "bankSim.deposit"
                    : "bankSim.withdraw",
                )}{" "}
                {entry.amountCents.toString()}
              </span>
              <span>
                {entry.rejected
                  ? `${t("bankSim.rejected")}: ${t(REASON_KEYS[entry.rejected])}`
                  : t("bankSim.accepted")}
                {" · "}
                {entry.balanceCents.toString()}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
