/**
 * Display names for levels (D-081). Level numbers stay fixed inside the app
 * (D-056): they key progress, links and notes. System Design is a new subject,
 * so its levels are shown counted from 1 with an "SD" prefix: Level 28 is
 * "SD 1". Object-oriented programming levels start at Level 54 and are shown
 * as "OOP 1" (D-096). The design patterns elective starts at Level 78 and is
 * shown as "DP 1" (D-097). Algorithm levels keep their numbers.
 */
export const FIRST_SYSTEM_DESIGN_LEVEL = 28;
export const FIRST_OOP_LEVEL = 54;
export const FIRST_PATTERNS_LEVEL = 78;

/** "7" for an algorithm level, "SD 1" for Level 28. */
export function levelShort(number: number): string {
  if (number >= FIRST_PATTERNS_LEVEL) {
    return `DP ${number - FIRST_PATTERNS_LEVEL + 1}`;
  }
  if (number >= FIRST_OOP_LEVEL) return `OOP ${number - FIRST_OOP_LEVEL + 1}`;
  return number >= FIRST_SYSTEM_DESIGN_LEVEL
    ? `SD ${number - FIRST_SYSTEM_DESIGN_LEVEL + 1}`
    : `${number}`;
}

/** "Level 7" for an algorithm level, "SD 1" for Level 28. */
export function levelLabel(number: number): string {
  return number >= FIRST_SYSTEM_DESIGN_LEVEL
    ? levelShort(number)
    : `Level ${number}`;
}

export const SYSTEM_DESIGN_TRACK = "system-design";
export const OOP_TRACK = "oop";
export const PATTERNS_TRACK = "patterns";

/** Only the algorithm track has level-up tests (D-092, D-096); the rule belongs to the track (D-088). */
export function hasLevelTest(level: { track: string }): boolean {
  return (
    level.track !== SYSTEM_DESIGN_TRACK &&
    level.track !== OOP_TRACK &&
    level.track !== PATTERNS_TRACK
  );
}
