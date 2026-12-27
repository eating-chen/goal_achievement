import { safeLink } from "./ics";
import type { AppState, Task } from "../types/task";

/**
 * Same-title templates: the link and done criteria the user set
 * once are remembered, so recurring tasks arrive filled in.
 * Imports must not overwrite details the user set (the template);
 * a task the user just typed wins over the template.
 */
export function withTemplate(state: AppState, task: Task, preferTemplate = false): Task {
  const tpl = state.templates[task.title] || { linkUrl: "", doneCriteria: "" };
  return {
    ...task,
    linkUrl: preferTemplate
      ? tpl.linkUrl || safeLink(task.linkUrl) || ""
      : safeLink(task.linkUrl) || tpl.linkUrl || "",
    doneCriteria: preferTemplate
      ? tpl.doneCriteria || task.doneCriteria || ""
      : task.doneCriteria || tpl.doneCriteria || "",
  };
}

export function rememberTemplate(
  state: AppState,
  title: string,
  linkUrl: string,
  doneCriteria: string,
): AppState {
  if (!linkUrl && !doneCriteria) return state;
  return {
    ...state,
    templates: { ...state.templates, [title]: { linkUrl: linkUrl || "", doneCriteria: doneCriteria || "" } },
  };
}

/** Apply edited link/criteria to every same-title task, and remember them. */
export function applyDetailsToSameTitle(
  state: AppState,
  title: string,
  linkUrl: string,
  doneCriteria: string,
): AppState {
  const days: AppState["days"] = {};
  for (const [key, tasks] of Object.entries(state.days)) {
    days[key] = tasks.map((t) => (t.title === title ? { ...t, linkUrl, doneCriteria } : t));
  }
  return rememberTemplate({ ...state, days }, title, linkUrl, doneCriteria);
}
