import { useEffect, useState } from "react";
import { toKey } from "../lib/core";
import { safeLink } from "../lib/ics";
import { claimReward } from "../lib/rate";
import { addTaskUnique } from "../lib/tasks";
import { applyDetailsToSameTitle, rememberTemplate, withTemplate } from "../lib/templates";
import { loadState, saveState } from "../services/storage";
import type { AppState, Task, TaskStatus } from "../types/task";

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export interface NewTaskInput {
  title: string;
  time: string;
  linkUrl: string;
  doneCriteria: string;
}

/**
 * Owns the app state and every mutation. Components render and
 * dispatch through these actions; business rules stay in lib/.
 */
export function useGoalState() {
  const [state, setState] = useState<AppState>(loadState);
  const [selectedKey, setSelectedKey] = useState(() => toKey(new Date()));

  useEffect(() => saveState(state), [state]);

  const tasksOf = (key: string): Task[] => state.days[key] || [];

  function addTask(input: NewTaskInput): void {
    const task = withTemplate(state, {
      id: uid(),
      title: input.title,
      time: input.time,
      status: "pending",
      linkUrl: safeLink(input.linkUrl),
      doneCriteria: input.doneCriteria,
    });
    const result = addTaskUnique(tasksOf(selectedKey), task, selectedKey);
    setState((prev) =>
      rememberTemplate(
        { ...prev, days: { ...prev.days, [selectedKey]: result.tasks } },
        task.title,
        task.linkUrl,
        task.doneCriteria,
      ),
    );
    if (!result.added) alert("這項任務今天已經有了，已合併成一份，不會重複計算 🌸");
  }

  function toggleStatus(task: Task, status: TaskStatus): void {
    const next = task.status === status ? "pending" : status;
    setState((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [selectedKey]: tasksOf(selectedKey).map((t) =>
          t.id === task.id ? { ...t, status: next } : t,
        ),
      },
    }));
  }

  function editDetails(task: Task): void {
    const nextLink = prompt("相關連結（https://…，留空清除）", task.linkUrl || "");
    if (nextLink === null) return;
    const nextCriteria = prompt("怎樣算達成（留空清除）", task.doneCriteria || "");
    if (nextCriteria === null) return;
    setState((prev) =>
      applyDetailsToSameTitle(prev, task.title, safeLink(nextLink), nextCriteria.trim()),
    );
  }

  function deleteTask(task: Task): void {
    setState((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [selectedKey]: tasksOf(selectedKey).filter((t) => t.id !== task.id),
      },
    }));
  }

  /** Claim is always for a named day (today), never for whatever
   *  day the calendar happens to be browsing. */
  function claim(key: string): void {
    const claimed = state.claimedRewards[key];
    const result = claimReward(tasksOf(key), Boolean(claimed));
    if (!result.ok || !result.reward || result.rate === null) {
      alert(
        result.reason === "pending"
          ? `還剩 ${result.pending} 項未確認，全部確認完才能領 reward 🌸`
          : "這個 reward 現在還不能領，明天再接再厲 🌱",
      );
      return;
    }
    const reward = result.reward;
    setState((prev) => ({
      ...prev,
      claimedRewards: {
        ...prev.claimedRewards,
        [key]: {
          tier: reward.tier,
          emoji: reward.emoji,
          title: reward.title,
          rate: result.rate as number,
          claimedAt: new Date().toISOString(),
        },
      },
    }));
    alert(`${reward.emoji} ${reward.title}領取成功！${reward.text}`);
  }

  function setReflection(key: string, text: string): void {
    setState((prev) => ({
      ...prev,
      reflections: { ...prev.reflections, [key]: text },
    }));
  }

  return {
    state,
    setState,
    selectedKey,
    setSelectedKey,
    tasksOf,
    addTask,
    toggleStatus,
    editDetails,
    deleteTask,
    claim,
    setReflection,
  };
}

export type GoalState = ReturnType<typeof useGoalState>;
