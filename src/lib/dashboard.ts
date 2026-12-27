import { toKey } from "./core";
import { monthRate, streak, summarize } from "./rate";
import type { AppState, DaySummary, Task } from "../types/task";

export { rewardCounts } from "./rate";

/**
 * Dashboard aggregates for the overview tab. Every number uses the
 * same accounting as the month rate: fully confirmed (settled) days
 * plus today's progress. Unsettled past days never count as 0%.
 */

export interface TrendPoint {
  key: string;
  /** Rate 0-100, or null for an unsettled day (drawn as a gap). */
  rate: number | null;
  isToday: boolean;
}

export interface StatusSlice {
  status: "done" | "partial" | "missed" | "pending";
  label: string;
  count: number;
}

export interface WeekdayAverage {
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number;
  label: string;
  average: number | null;
  days: number;
}

export interface DashboardKpis {
  doneToday: number;
  totalToday: number;
  pendingToday: number;
  monthRate: number | null;
  /** Month rate minus previous month rate; null when either is unknown. */
  monthRateDelta: number | null;
  streakDays: number;
  monthDoneTasks: number;
  settledDays: number;
  elapsedDays: number;
}

const WEEKDAY_LABELS = ["日", "一", "二", "三", "四", "五", "六"];

/** Days that count toward aggregates: settled days plus today. */
function countedDays(
  daysByKey: Record<string, Task[]>,
  todayKey: string,
  monthPrefix?: string,
): Array<{ key: string; day: DaySummary }> {
  const result: Array<{ key: string; day: DaySummary }> = [];
  for (const [key, tasks] of Object.entries(daysByKey)) {
    if (monthPrefix && !key.startsWith(monthPrefix)) continue;
    if (key > todayKey) continue;
    const day = summarize(tasks.map((t) => ({ ...t, date: key })));
    if (day.total === 0) continue;
    if (key === todayKey || day.pending === 0) result.push({ key, day });
  }
  return result.sort((a, b) => a.key.localeCompare(b.key));
}

/** Last `count` days ending today; unsettled days stay null (a gap). */
export function trend(
  daysByKey: Record<string, Task[]>,
  todayKey: string,
  count = 14,
): TrendPoint[] {
  const points: TrendPoint[] = [];
  const cursor = new Date(todayKey + "T00:00:00");
  cursor.setDate(cursor.getDate() - (count - 1));
  for (let i = 0; i < count; i += 1) {
    const key = toKey(cursor);
    const day = summarize((daysByKey[key] || []).map((t) => ({ ...t, date: key })));
    const settled = day.total > 0 && (key === todayKey || day.pending === 0);
    points.push({ key, rate: settled ? day.rate : null, isToday: key === todayKey });
    cursor.setDate(cursor.getDate() + 1);
  }
  return points;
}

/** This month's task status counts over counted days. */
export function statusDistribution(
  daysByKey: Record<string, Task[]>,
  monthPrefix: string,
  todayKey: string,
): StatusSlice[] {
  const slices: StatusSlice[] = [
    { status: "done", label: "完成", count: 0 },
    { status: "partial", label: "部分完成", count: 0 },
    { status: "missed", label: "未完成", count: 0 },
    { status: "pending", label: "待確認", count: 0 },
  ];
  for (const { day } of countedDays(daysByKey, todayKey, monthPrefix)) {
    slices[0].count += day.done;
    slices[1].count += day.partial;
    slices[2].count += day.missed;
    slices[3].count += day.pending;
  }
  return slices;
}

/** Average rate per weekday over this month's counted days. */
export function weekdayAverages(
  daysByKey: Record<string, Task[]>,
  monthPrefix: string,
  todayKey: string,
): WeekdayAverage[] {
  const sums = WEEKDAY_LABELS.map(() => ({ total: 0, days: 0 }));
  for (const { key, day } of countedDays(daysByKey, todayKey, monthPrefix)) {
    if (day.rate === null) continue;
    const bucket = sums[new Date(key + "T00:00:00").getDay()];
    bucket.total += day.rate;
    bucket.days += 1;
  }
  return sums.map((bucket, weekday) => ({
    weekday,
    label: WEEKDAY_LABELS[weekday],
    average: bucket.days ? Math.round(bucket.total / bucket.days) : null,
    days: bucket.days,
  }));
}

function previousMonthPrefix(monthPrefix: string): string {
  const [year, month] = monthPrefix.slice(0, 7).split("-").map(Number);
  const prev = new Date(year, month - 2, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}-`;
}

export function dashboardKpis(state: AppState, todayKey: string): DashboardKpis {
  const monthPrefix = todayKey.slice(0, 8);
  const today = summarize(state.days[todayKey] || []);
  const counted = countedDays(state.days, todayKey, monthPrefix);
  const current = monthRate(state.days, monthPrefix, todayKey);
  const previous = monthRate(state.days, previousMonthPrefix(monthPrefix), todayKey);
  return {
    doneToday: today.done,
    totalToday: today.total,
    pendingToday: today.pending,
    monthRate: current,
    monthRateDelta: current === null || previous === null ? null : current - previous,
    streakDays: streak(state.days, todayKey),
    monthDoneTasks: counted.reduce((sum, { day }) => sum + day.done, 0),
    settledDays: counted.filter(({ key, day }) => key < todayKey && day.pending === 0).length +
      (today.total > 0 && today.pending === 0 ? 1 : 0),
    elapsedDays: Number(todayKey.slice(8, 10)),
  };
}
