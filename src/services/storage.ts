import { dedupeTasks } from "../lib/tasks";
import type { AppState } from "../types/task";

/**
 * Browser persistence: everything lives in localStorage, nothing
 * is uploaded. The key and shape are unchanged from the legacy
 * classic-script version, so existing data loads as-is.
 */
export const STORAGE_KEY = "goal-achievement-v1";

export function emptyState(): AppState {
  return { days: {}, reflections: {}, templates: {}, claimedRewards: {} };
}

/** Collapse any duplicates already in storage (same date + title + start time). */
export function dedupeState(state: AppState): AppState {
  const days: AppState["days"] = {};
  for (const [key, tasks] of Object.entries(state.days || {})) {
    days[key] = Array.isArray(tasks) ? dedupeTasks(tasks, key) : tasks;
  }
  return { ...state, days };
}

export function loadState(): AppState {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (parsed && typeof parsed === "object") {
      return dedupeState({ ...emptyState(), ...parsed });
    }
  } catch {
    /* corrupted storage falls back to empty */
  }
  return emptyState();
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** Parse an exported backup; returns null when the shape is wrong. */
export function parseBackup(text: string): AppState | null {
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed.days !== "object" || parsed.days === null) return null;
    return dedupeState({ ...emptyState(), ...parsed });
  } catch {
    return null;
  }
}
