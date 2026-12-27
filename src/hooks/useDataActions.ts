import type { Dispatch, SetStateAction } from "react";
import { toKey } from "../lib/core";
import { parseIcs } from "../lib/ics";
import { addTaskUnique } from "../lib/tasks";
import { withTemplate } from "../lib/templates";
import { parseBackup } from "../services/storage";
import type { AppState, Task } from "../types/task";

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** File-level actions: .ics import, JSON backup, demo data. */
export function useDataActions(
  state: AppState,
  setState: Dispatch<SetStateAction<AppState>>,
  selectedKey: string,
) {
  async function importIcs(file: File): Promise<void> {
    const events = parseIcs(await file.text());
    let added = 0;
    setState((prev) => {
      const days = { ...prev.days };
      for (const ev of events) {
        // Identity is date + title + start time, not the calendar UID:
        // a task added manually and later imported merges into the
        // existing copy, keeping its status and link/criteria.
        const task = withTemplate(
          prev,
          {
            id: uid(),
            title: ev.title,
            time: ev.time,
            status: "pending",
            source: "google-calendar-ics",
            linkUrl: ev.linkUrl || "",
            doneCriteria: ev.doneCriteria || "",
          },
          true,
        );
        const result = addTaskUnique(days[ev.date] || [], task, ev.date);
        days[ev.date] = result.tasks;
        if (result.added) added += 1;
      }
      return { ...prev, days };
    });
    alert(`已匯入 ${added} 項任務（重複的已略過）。今晚再逐項確認完成狀態就好 🌸`);
  }

  function loadDemo(): void {
    const demo: Array<[string, string]> = [
      ["AI/ML 閱讀＋英文寫作", "讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。"],
      ["NativeCamp 口說 25 分鐘", "使用至少 2 個新表達，紀錄 2 個錯誤。"],
      ["晚上戶外籃球", "打滿 40 分鐘，結束後拉筋 5 分鐘。"],
      ["睡前回顧今天", "寫下一句話回顧，並選出明天最重要的一件事。"],
    ];
    const tasks: Task[] = demo.map(([title, doneCriteria], i) => ({
      id: uid(),
      title,
      time: "",
      status: i === 0 ? "done" : "pending",
      linkUrl: "",
      doneCriteria,
    }));
    setState((prev) => ({ ...prev, days: { ...prev.days, [selectedKey]: tasks } }));
  }

  function exportBackup(): void {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `goal-achievement-${toKey(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importBackup(file: File): Promise<void> {
    const parsed = parseBackup(await file.text());
    if (!parsed) {
      alert("這個備份檔格式不正確，沒有還原。");
      return;
    }
    setState(parsed);
  }

  return { importIcs, loadDemo, exportBackup, importBackup };
}
