import type { Task, TaskStatus } from "../types/task";

/**
 * Status rules shared by every logic module.
 *
 * Weights: done = 1, partial = 0.5, missed = 0. Pending tasks count
 * in the denominator as 0 — finishing 1 of 7 tasks is 14%, never a
 * fake 100%. Only "excluded" tasks (marked 不計入) leave the rate.
 */
export const WEIGHTS: Partial<Record<TaskStatus, number>> = {
  done: 1,
  partial: 0.5,
  missed: 0,
};

export function isConfirmed(task: Task): boolean {
  return task.status in WEIGHTS;
}

export function isExcluded(task: Task): boolean {
  return task.status === "excluded";
}

/** Tasks that count toward the achievement rate. */
export function counted(tasks: Task[]): Task[] {
  return tasks.filter((t) => !isExcluded(t));
}

/** Local date key "YYYY-MM-DD". */
export function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
