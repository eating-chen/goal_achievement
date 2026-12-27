"use strict";

/**
 * Shared constants for Goal Achievement.
 * Every logic file works in the browser (window.GoalAchievement,
 * loaded in order by index.html) and in Node (module.exports),
 * so the same rules that power the UI are covered by tests.
 *
 * Status weights: done = 1, partial = 0.5, missed = 0.
 * Pending tasks count in the denominator as 0 — finishing 1 of 7
 * tasks is 14%, never a fake 100%. Only "excluded" tasks (the user
 * marked them 不計入) are left out of the rate entirely.
 */
(function (root) {
  const WEIGHTS = { done: 1, partial: 0.5, missed: 0 };

  function isConfirmed(task) {
    return Object.prototype.hasOwnProperty.call(WEIGHTS, task.status);
  }

  function isExcluded(task) {
    return task.status === "excluded";
  }

  /** Tasks that count toward the achievement rate. */
  function counted(tasks) {
    return tasks.filter((t) => !isExcluded(t));
  }

  function toKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const api = { WEIGHTS, isConfirmed, isExcluded, counted, toKey };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GoalAchievement = Object.assign(root.GoalAchievement || {}, api);
})(typeof self !== "undefined" ? self : this);
