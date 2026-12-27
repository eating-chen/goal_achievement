"use strict";

/**
 * Browser state: everything lives in localStorage, nothing is
 * uploaded. Exposed as window.GoalApp for render.js and app.js.
 */
(function () {
  const GA = window.GoalAchievement;
  const STORAGE_KEY = "goal-achievement-v1";
  const $ = (id) => document.getElementById(id);

  function emptyState() {
    return { days: {}, reflections: {}, templates: {}, claimedRewards: {} };
  }

  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (parsed && typeof parsed === "object") return dedupeState({ ...emptyState(), ...parsed });
    } catch (_) { /* corrupted storage falls back to empty */ }
    return emptyState();
  }

  /** Collapse any duplicates already in storage (same date + title + start time). */
  function dedupeState(next) {
    for (const [key, tasks] of Object.entries(next.days || {})) {
      if (Array.isArray(tasks)) next.days[key] = GA.dedupeTasks(tasks, key);
    }
    return next;
  }

  const app = {
    $,
    state: load(),
    selectedKey: GA.toKey(new Date()),
    save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(app.state)); },
    tasksOf(key) { return app.state.days[key] || []; },
    uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
    dedupeState,
    emptyState,
  };

  /** Same-title template: link + criteria remembered across weeks. */
  app.templateFor = (title) => app.state.templates[title] || {};
  app.rememberTemplate = (title, linkUrl, doneCriteria) => {
    if (linkUrl || doneCriteria) app.state.templates[title] = { linkUrl: linkUrl || "", doneCriteria: doneCriteria || "" };
  };
  app.withTemplate = (task, preferTemplate) => {
    const tpl = app.templateFor(task.title);
    // Imports must not overwrite details the user set (the template);
    // a task the user just typed wins over the template.
    return {
      ...task,
      linkUrl: preferTemplate ? (tpl.linkUrl || GA.safeLink(task.linkUrl) || "") : (GA.safeLink(task.linkUrl) || tpl.linkUrl || ""),
      doneCriteria: preferTemplate ? (tpl.doneCriteria || task.doneCriteria || "") : (task.doneCriteria || tpl.doneCriteria || ""),
    };
  };

  window.GoalApp = app;
})();
