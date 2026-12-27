import { describe, expect, it } from "vitest";
import { dashboardKpis, rewardCounts, statusDistribution, trend, weekdayAverages } from "./dashboard";
import type { AppState, Task, TaskStatus } from "../types/task";

let seq = 0;
function task(status: TaskStatus): Task {
  seq += 1;
  return { id: `t${seq}`, title: `task-${seq}`, time: "", status, linkUrl: "", doneCriteria: "" };
}
function day(...statuses: TaskStatus[]): Task[] {
  return statuses.map(task);
}

// 2026-12-26 (Sat) settled 100%, 2026-12-27 (Sun) today 4/7 done,
// 2026-12-20 left unconfirmed, 2026-11-15 settled 50%.
const days: Record<string, Task[]> = {
  "2026-11-15": day("done", "missed"),
  "2026-12-20": day("done", "pending"),
  "2026-12-26": day("done"),
  "2026-12-27": day("done", "done", "done", "done", "pending", "pending", "pending"),
};
const state: AppState = {
  days,
  reflections: {},
  templates: {},
  claimedRewards: {
    "2026-12-26": { tier: "perfect", emoji: "🌸", title: "全清大獎", rate: 100, claimedAt: "2026-12-26T15:00:00Z" },
    "2026-11-15": { tier: "encouragement", emoji: "🍵", title: "鼓勵獎", rate: 50, claimedAt: "2026-11-15T15:00:00Z" },
  },
};

describe("trend", () => {
  it("shows settled days and today, unsettled past days are gaps not 0%", () => {
    const points = trend(days, "2026-12-27");
    expect(points).toHaveLength(14);
    expect(points.at(-1)).toEqual({ key: "2026-12-27", rate: 57, isToday: true });
    expect(points.find((p) => p.key === "2026-12-26")?.rate).toBe(100);
    expect(points.find((p) => p.key === "2026-12-20")?.rate).toBeNull();
  });
});

describe("statusDistribution", () => {
  it("counts only settled days plus today, matching the month denominator", () => {
    const slices = statusDistribution(days, "2026-12-", "2026-12-27");
    expect(slices.map((s) => s.count)).toEqual([5, 0, 0, 3]);
  });
});

describe("weekdayAverages", () => {
  it("averages counted days per weekday", () => {
    const averages = weekdayAverages(days, "2026-12-", "2026-12-27");
    expect(averages[6]).toMatchObject({ label: "六", average: 100, days: 1 });
    expect(averages[0]).toMatchObject({ label: "日", average: 57, days: 1 });
    expect(averages[1].average).toBeNull();
  });
});

describe("rewardCounts", () => {
  it("counts claims per tier within the month only", () => {
    const counts = rewardCounts(state, "2026-12-");
    expect(counts.map((c) => c.count)).toEqual([0, 0, 0, 1]);
  });
});

describe("dashboardKpis", () => {
  it("reports progress, month rate with delta, and settled days", () => {
    const kpis = dashboardKpis(state, "2026-12-27");
    expect(kpis.doneToday).toBe(4);
    expect(kpis.totalToday).toBe(7);
    expect(kpis.pendingToday).toBe(3);
    expect(kpis.monthRate).toBe(63); // (1 + 4) / (1 + 7)
    expect(kpis.monthRateDelta).toBe(13); // 63 - 50 (November)
    expect(kpis.monthDoneTasks).toBe(5);
    expect(kpis.settledDays).toBe(1);
    expect(kpis.elapsedDays).toBe(27);
  });
});
