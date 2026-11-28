import { useEffect } from "react";
import { api } from "../api";

/**
 * Tells the server which level the player just opened, so the Continue card
 * can return to it on any device (T-727). Fire and forget: a failure only
 * means the card keeps pointing at the previous level.
 */
export function useReportOpened(level: number): void {
  useEffect(() => {
    if (!Number.isInteger(level) || level < 1) return;
    api.post(`/api/v1/levels/${level}/opened`).catch(() => undefined);
  }, [level]);
}
