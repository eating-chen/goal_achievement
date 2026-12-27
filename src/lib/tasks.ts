import { isConfirmed } from "./core";
import type { Task } from "../types/task";

/**
 * Task identity and de-duplication.
 * Identity is date + title + start time — not a calendar event id.
 * The same task may be added manually and later imported from
 * Google Calendar under a different external key; keying on the id
 * alone created duplicates. Title whitespace and time padding are
 * normalized so "9:30" and "09:30" still match.
 */
function normalizeTitle(title: string): string {
  return String(title || "").trim().replace(/\s+/g, " ");
}

function normalizeTime(time: string): string {
  const m = String(time || "").trim().match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
}

export function taskKey(task: Task, dateKey?: string): string {
  return [task.date || dateKey || "", normalizeTitle(task.title), normalizeTime(task.time)].join("|");
}

/**
 * Merge `incoming` into `existing` (same taskKey): a confirmed
 * status always wins over pending, and link/criteria are filled
 * in from whichever copy has them, never blanked out.
 */
export function mergeTask(existing: Task, incoming: Task): Task {
  return {
    ...existing,
    status: isConfirmed(existing) ? existing.status : incoming.status || existing.status,
    linkUrl: existing.linkUrl || incoming.linkUrl || "",
    doneCriteria: existing.doneCriteria || incoming.doneCriteria || "",
    source: existing.source || incoming.source,
  };
}

/** Collapse duplicate tasks (same date + title + start time) into one. */
export function dedupeTasks(tasks: Task[], dateKey?: string): Task[] {
  const byKey = new Map<string, Task>();
  for (const task of tasks) {
    const key = taskKey(task, dateKey);
    const existing = byKey.get(key);
    byKey.set(key, existing ? mergeTask(existing, task) : task);
  }
  return [...byKey.values()];
}

/**
 * Add a task to a day's list unless the same task (date + title +
 * start time) is already there, in which case the two copies merge.
 * `added` is false when it merged.
 */
export function addTaskUnique(
  dayTasks: Task[],
  task: Task,
  dateKey: string,
): { tasks: Task[]; added: boolean } {
  const key = taskKey(task, dateKey);
  const index = dayTasks.findIndex((t) => taskKey(t, dateKey) === key);
  if (index < 0) return { tasks: [...dayTasks, task], added: true };
  const tasks = [...dayTasks];
  tasks[index] = mergeTask(tasks[index], task);
  return { tasks, added: false };
}
