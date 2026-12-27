/** Shared data shapes. The persisted shape matches the legacy
 *  localStorage format ("goal-achievement-v1") so existing user
 *  data carries over without migration. */

export type TaskStatus = "pending" | "done" | "partial" | "missed" | "excluded";

export interface Task {
  id: string;
  title: string;
  /** Start time "HH:MM", or "" when unscheduled. */
  time: string;
  status: TaskStatus;
  linkUrl: string;
  doneCriteria: string;
  /** Origin, e.g. "google-calendar-ics" for imported tasks. */
  source?: string;
  /** Set only when summarizing across days, for task identity. */
  date?: string;
}

/** Same-title template: link + criteria remembered across weeks. */
export interface TaskTemplate {
  linkUrl: string;
  doneCriteria: string;
}

export interface ClaimedReward {
  tier: string;
  emoji: string;
  title: string;
  rate: number;
  claimedAt: string;
}

export interface AppState {
  /** Tasks by date key "YYYY-MM-DD". */
  days: Record<string, Task[]>;
  reflections: Record<string, string>;
  templates: Record<string, TaskTemplate>;
  claimedRewards: Record<string, ClaimedReward>;
}

export interface Reward {
  tier: string;
  emoji: string;
  title: string;
  text: string;
  /** Minimum rate for this tier; absent for non-tier messages. */
  min?: number;
}

export interface DaySummary {
  total: number;
  done: number;
  partial: number;
  missed: number;
  pending: number;
  excluded: number;
  rate: number | null;
}
