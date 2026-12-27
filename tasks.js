"use strict";

/**
 * Task identity and de-duplication.
 * Identity is date + title + start time — not a calendar event id.
 * The same task may be added manually and later synced or imported
 * from Google Calendar under a different (or differently written)
 * external key; keying on the id alone created duplicates.
 * Title whitespace and time padding are normalized so "9:30" and
 * "09:30" (or stray spaces in the title) still match.
 */
(function (root) {
  const core = typeof module === "object" && module.exports
    ? require("./core.js")
    : root.GoalAchievement;
  const { isConfirmed } = core;

  function normalizeTitle(title) {
    return String(title || "").trim().replace(/\s+/g, " ");
  }

  function normalizeTime(time) {
    const m = String(time || "").trim().match(/^(\d{1,2}):(\d{2})/);
    return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
  }

  function taskKey(task, dateKey) {
    return [task.date || dateKey || "", normalizeTitle(task.title), normalizeTime(task.time)].join("|");
  }

  /**
   * Merge `incoming` into `existing` (same taskKey): a confirmed
   * status always wins over pending, and link/criteria are filled
   * in from whichever copy has them, never blanked out.
   */
  function mergeTask(existing, incoming) {
    return {
      ...existing,
      status: isConfirmed(existing) ? existing.status : incoming.status || existing.status,
      linkUrl: existing.linkUrl || incoming.linkUrl || "",
      doneCriteria: existing.doneCriteria || incoming.doneCriteria || "",
      source: existing.source || incoming.source,
    };
  }

  /** Collapse duplicate tasks (same date + title + start time) into one. */
  function dedupeTasks(tasks, dateKey) {
    const byKey = new Map();
    for (const task of tasks) {
      const key = taskKey(task, dateKey);
      byKey.set(key, byKey.has(key) ? mergeTask(byKey.get(key), task) : task);
    }
    return [...byKey.values()];
  }

  /**
   * Add a task to a day's list unless the same task (date + title +
   * start time) is already there, in which case the two copies merge.
   * Returns { tasks, added } — added is false when it merged.
   */
  function addTaskUnique(dayTasks, task, dateKey) {
    const key = taskKey(task, dateKey);
    const index = dayTasks.findIndex((t) => taskKey(t, dateKey) === key);
    if (index < 0) return { tasks: [...dayTasks, task], added: true };
    const tasks = [...dayTasks];
    tasks[index] = mergeTask(tasks[index], task);
    return { tasks, added: false };
  }

  const api = { taskKey, mergeTask, dedupeTasks, addTaskUnique };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GoalAchievement = Object.assign(root.GoalAchievement || {}, api);
})(typeof self !== "undefined" ? self : this);
