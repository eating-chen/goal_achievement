import { WEIGHTS, counted, isConfirmed, isExcluded, toKey } from "./core";
import { dedupeTasks } from "./tasks";
import type { AppState, DaySummary, Reward, Task } from "../types/task";

/**
 * Achievement rate, reward tiers and claiming.
 *
 * The denominator is every counted task of the day (excluded tasks
 * aside): done = 1, partial = 0.5, missed/pending = 0. Finishing
 * 1 of 7 tasks shows 14%, not 100% — the rate only reaches 100%
 * when everything is actually done.
 *
 * Rewards come in four tiers (25/50/75/100%) and can be claimed
 * only after every counted task is confirmed, once per day.
 */

/** Achievement rate (0-100) over all counted tasks; null when none. */
export function achievementRate(tasks: Task[]): number | null {
  const list = counted(dedupeTasks(tasks));
  if (list.length === 0) return null;
  const score = list.reduce((sum, t) => sum + (WEIGHTS[t.status] || 0), 0);
  return Math.round((score / list.length) * 100);
}

export function summarize(tasks: Task[]): DaySummary {
  // Dedupe first so a duplicated task never counts twice. Callers
  // summarizing across days must carry each task's `date` so
  // same-title tasks on different days stay separate.
  const unique = dedupeTasks(tasks);
  const list = counted(unique);
  return {
    total: list.length,
    done: list.filter((t) => t.status === "done").length,
    partial: list.filter((t) => t.status === "partial").length,
    missed: list.filter((t) => t.status === "missed").length,
    pending: list.filter((t) => !isConfirmed(t)).length,
    excluded: unique.filter(isExcluded).length,
    rate: achievementRate(unique),
  };
}

/** Small, kind rewards decided by the secretary, lowest first. */
export const REWARD_TIERS: Reward[] = [
  { min: 25, tier: "starter", emoji: "🌱", title: "起步獎", text: "有開始就是好事：休息 5 分鐘，喝杯水，明天再往前一點。" },
  { min: 50, tier: "encouragement", emoji: "🍵", title: "鼓勵獎", text: "泡杯熱茶、休息 10 分鐘。明天挑最重要的一件先做就好。" },
  { min: 75, tier: "small", emoji: "⭐", title: "小獎勵", text: "給自己一杯喜歡的飲料或一份小點心，你值得。" },
  { min: 100, tier: "perfect", emoji: "🌸", title: "全清大獎", text: "今晚可以安心放鬆 30 分鐘，做一件純粹開心的事，不用有罪惡感。" },
];

/** The reward a rate earns; below 25% is encouragement, not a tier. */
export function rewardFor(rate: number | null): Reward {
  if (rate === null) {
    return { tier: "pending", emoji: "🌙", title: "等待今晚確認", text: "先把今天的任務逐項確認，達成率和 reward 就會出現。" };
  }
  const earned = [...REWARD_TIERS].reverse().find((t) => rate >= (t.min ?? 0));
  if (earned) return { ...earned };
  return { tier: "gentle", emoji: "🌱", title: "重新出發", text: "今天辛苦了，不用懲罰自己。明天只先鎖定 1 件最重要的事。" };
}

export interface ClaimResult {
  ok: boolean;
  reason?: "no-tasks" | "pending" | "below-tier" | "already-claimed" | "tier-too-high";
  rate: number | null;
  pending: number;
  reward?: Reward;
}

/**
 * Try to claim today's reward. Blocked while any counted task is
 * still pending, below the 25% tier, when already claimed, or
 * when asking for a higher tier than the rate actually earned.
 */
export function claimReward(tasks: Task[], alreadyClaimed: boolean, requestedTier?: string): ClaimResult {
  const day = summarize(tasks);
  if (day.total === 0) return { ok: false, reason: "no-tasks", rate: null, pending: 0 };
  if (day.pending > 0) return { ok: false, reason: "pending", rate: day.rate, pending: day.pending };
  const reward = rewardFor(day.rate);
  if (!REWARD_TIERS.some((t) => t.tier === reward.tier)) {
    return { ok: false, reason: "below-tier", rate: day.rate, pending: 0, reward };
  }
  if (alreadyClaimed) return { ok: false, reason: "already-claimed", rate: day.rate, pending: 0, reward };
  if (requestedTier && requestedTier !== reward.tier) {
    const asked = REWARD_TIERS.find((t) => t.tier === requestedTier);
    if (!asked || (day.rate ?? 0) < (asked.min ?? 0)) {
      return { ok: false, reason: "tier-too-high", rate: day.rate, pending: 0, reward };
    }
  }
  return { ok: true, rate: day.rate, pending: 0, reward };
}

/**
 * Month rate: days that are fully confirmed, plus today's progress.
 * Past days left unconfirmed and future days never drag it to 0%.
 */
export function monthRate(
  daysByKey: Record<string, Task[]>,
  monthPrefix: string,
  todayKey: string,
): number | null {
  const countedDays: DaySummary[] = [];
  for (const [key, tasks] of Object.entries(daysByKey)) {
    if (!key.startsWith(monthPrefix)) continue;
    const day = summarize(tasks.map((t) => ({ ...t, date: key })));
    if (day.total === 0) continue;
    if (key === todayKey || (key < todayKey && day.pending === 0)) countedDays.push(day);
  }
  if (countedDays.length === 0) return null;
  const score = countedDays.reduce((s, d) => s + d.done + d.partial * 0.5, 0);
  const total = countedDays.reduce((s, d) => s + d.total, 0);
  return Math.round((score / total) * 100);
}

/** Consecutive fully-confirmed days (ending at `endKey`) at/above threshold. */
export function streak(daysByKey: Record<string, Task[]>, endKey: string, threshold = 75): number {
  let count = 0;
  const cursor = new Date(endKey + "T00:00:00");
  for (;;) {
    const day = summarize(daysByKey[toKey(cursor)] || []);
    if (day.rate === null || day.pending > 0 || day.rate < threshold) break;
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** Claims per reward tier within the month, lowest tier first. */
export function rewardCounts(
  state: AppState,
  monthPrefix: string,
): Array<{ tier: string; emoji: string; title: string; count: number }> {
  return REWARD_TIERS.map((tier) => ({
    tier: tier.tier,
    emoji: tier.emoji,
    title: tier.title,
    count: Object.entries(state.claimedRewards).filter(
      ([key, claim]) => key.startsWith(monthPrefix) && claim.tier === tier.tier,
    ).length,
  }));
}

