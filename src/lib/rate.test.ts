import { describe, expect, test } from "vitest";
import { achievementRate, claimReward, monthRate, rewardFor, streak, summarize } from "./rate";
import type { Task, TaskStatus } from "../types/task";

// Distinct titles: tasks are identified by date + title + start time,
// so placeholders sharing one title would (correctly) dedupe into one.
let seq = 0;
const t = (status: TaskStatus): Task => ({
  id: `t${++seq}`,
  title: `task-${seq}`,
  time: "",
  status,
  linkUrl: "",
  doneCriteria: "",
});
const day = (...statuses: TaskStatus[]): Task[] => statuses.map(t);

describe("achievement rate", () => {
  test("denominator is every task of the day: 1 of 7 done is 14%, not 100%", () => {
    expect(
      achievementRate(day("done", "pending", "pending", "pending", "pending", "pending", "pending")),
    ).toBe(14);
    expect(achievementRate(day("done", "pending"))).toBe(50);
    expect(achievementRate(day("pending"))).toBe(0);
    expect(achievementRate([])).toBeNull();
  });

  test("excluded tasks leave the denominator entirely", () => {
    expect(achievementRate(day("done", "excluded", "excluded"))).toBe(100);
    expect(achievementRate(day("excluded"))).toBeNull();
    expect(summarize(day("done", "partial", "missed", "pending", "excluded"))).toEqual({
      total: 4, done: 1, partial: 1, missed: 1, pending: 1, excluded: 1, rate: 38,
    });
  });

  test("partial completion counts as half", () => {
    expect(achievementRate(day("done", "partial", "missed", "done"))).toBe(63);
  });
});

describe("reward tiers and claiming", () => {
  test("reward tiers at 25/50/75/100 boundaries", () => {
    expect(rewardFor(24).tier).toBe("gentle");
    expect(rewardFor(25).tier).toBe("starter");
    expect(rewardFor(49).tier).toBe("starter");
    expect(rewardFor(50).tier).toBe("encouragement");
    expect(rewardFor(74).tier).toBe("encouragement");
    expect(rewardFor(75).tier).toBe("small");
    expect(rewardFor(99).tier).toBe("small");
    expect(rewardFor(100).tier).toBe("perfect");
    expect(rewardFor(null).tier).toBe("pending");
  });

  test("reward cannot be claimed while tasks are still pending", () => {
    const result = claimReward(day("done", "done", "done", "pending"), false);
    expect(result.ok).toBe(false);
    expect(result.reason).toBe("pending");
    expect(result.pending).toBe(1);
  });

  test("claiming a higher tier than earned is blocked", () => {
    const tasks = day("done", "done", "done", "missed"); // 75%
    const greedy = claimReward(tasks, false, "perfect");
    expect(greedy.ok).toBe(false);
    expect(greedy.reason).toBe("tier-too-high");
    expect(greedy.reward?.tier).toBe("small"); // tells you what you did earn
    const fair = claimReward(tasks, false, "small");
    expect(fair.ok).toBe(true);
    expect(fair.rate).toBe(75);
  });

  test("claim succeeds once, then repeats and low days are blocked", () => {
    expect(claimReward(day("done"), false).ok).toBe(true);
    expect(claimReward(day("done"), true).reason).toBe("already-claimed");
    expect(claimReward(day("missed", "missed", "missed", "partial"), false).reason).toBe(
      "below-tier",
    ); // 13%
    expect(claimReward([], false).reason).toBe("no-tasks");
  });
});

describe("month rate and streak", () => {
  test("month rate counts confirmed days plus today, not future pending", () => {
    const days = {
      "2026-12-20": day("done", "done"), // confirmed: 2/2
      "2026-12-21": day("done", "pending"), // past, unconfirmed: skipped
      "2026-12-27": day("done", "pending", "pending", "pending"), // today: 1/4
      "2026-12-28": day("pending", "pending"), // future: skipped
    };
    expect(monthRate(days, "2026-12-", "2026-12-27")).toBe(50); // (2+1)/(2+4)
    expect(monthRate({}, "2026-12-", "2026-12-27")).toBeNull();
  });

  test("streak counts consecutive confirmed 75%+ days ending today", () => {
    const days: Record<string, Task[]> = {
      "2026-12-24": day("done"),
      "2026-12-25": day("done", "partial"), // 75% still counts
      "2026-12-26": day("done"),
    };
    expect(streak(days, "2026-12-26")).toBe(3);
    days["2026-12-25"] = day("done", "missed"); // 50% breaks it
    expect(streak(days, "2026-12-26")).toBe(1);
    days["2026-12-26"] = day("done", "pending"); // unconfirmed today breaks it
    expect(streak(days, "2026-12-26")).toBe(0);
  });
});
