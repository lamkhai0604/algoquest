import { describe, expect, it } from "vitest";
import { hasLevelTest, levelLabel, levelShort } from "./levelLabel";

describe("level labels", () => {
  it("keeps algorithm level numbers", () => {
    expect(levelLabel(1)).toBe("Level 1");
    expect(levelLabel(27)).toBe("Level 27");
    expect(levelShort(27)).toBe("27");
  });

  it("counts System Design levels from 1", () => {
    expect(levelLabel(28)).toBe("SD 1");
    expect(levelLabel(29)).toBe("SD 2");
    expect(levelShort(53)).toBe("SD 26");
  });

  it("counts OOP levels from 1", () => {
    expect(levelLabel(54)).toBe("OOP 1");
    expect(levelShort(60)).toBe("OOP 7");
    expect(levelShort(77)).toBe("OOP 24");
  });
});

describe("design patterns labels", () => {
  it("counts design pattern levels from 1", () => {
    expect(levelLabel(78)).toBe("DP 1");
    expect(levelShort(86)).toBe("DP 9");
  });
});

describe("hasLevelTest", () => {
  it("is true for the algorithms track and false for System Design", () => {
    expect(hasLevelTest({ track: "algorithms" })).toBe(true);
    expect(hasLevelTest({ track: "system-design" })).toBe(false);
    expect(hasLevelTest({ track: "oop" })).toBe(false);
    expect(hasLevelTest({ track: "patterns" })).toBe(false);
  });
});
