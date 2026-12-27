import { describe, expect, test } from "vitest";
import { achievementRate, summarize } from "./rate";
import { addTaskUnique, dedupeTasks } from "./tasks";
import type { Task } from "../types/task";

const task = (partial: Partial<Task>): Task => ({
  id: "x",
  title: "",
  time: "",
  status: "pending",
  linkUrl: "",
  doneCriteria: "",
  ...partial,
});

describe("task de-duplication", () => {
  test("manual task and imported copy merge by date + title + start time", () => {
    const manual = task({
      id: "m1", title: "Anki 單字複習", time: "9:30", status: "done", doneCriteria: "複習 15 分鐘",
    });
    const imported = task({
      id: "c1",
      title: " Anki  單字複習 ",
      time: "09:30",
      source: "google-calendar-ics",
      linkUrl: "https://example.com/tracker",
    });
    const { tasks, added } = addTaskUnique([manual], imported, "2026-12-27");
    expect(added).toBe(false);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].status).toBe("done"); // confirmed status survives the import
    expect(tasks[0].doneCriteria).toBe("複習 15 分鐘");
    expect(tasks[0].linkUrl).toBe("https://example.com/tracker"); // filled from imported copy
  });

  test("re-importing the same event never creates a second copy", () => {
    const ev = task({ id: "c1", title: "運動", time: "16:00", doneCriteria: "運動 2 小時" });
    const day = addTaskUnique([], ev, "2026-12-27").tasks;
    // Same event again, this time under a different calendar UID/id.
    const again = addTaskUnique(day, { ...ev, id: "c2" }, "2026-12-27");
    expect(again.added).toBe(false);
    expect(again.tasks).toHaveLength(1);
    expect(summarize(again.tasks).total).toBe(1);
  });

  test("duplicates already in storage collapse and never double-count", () => {
    const dup = [
      task({ title: "空英聽力", time: "14:00" }),
      task({
        title: "空英聽力",
        time: "14:00",
        status: "done",
        linkUrl: "https://example.com",
        doneCriteria: "口頭摘要 3 句",
      }),
      task({ title: "LeetCode 一題", time: "14:45", status: "missed" }),
    ];
    const unique = dedupeTasks(dup, "2026-12-27");
    expect(unique).toHaveLength(2);
    expect(unique[0].status).toBe("done");
    expect(unique[0].doneCriteria).toBe("口頭摘要 3 句");
    expect(achievementRate(dup)).toBe(50); // 1 done + 1 missed, duplicate ignored
    expect(summarize(dup).total).toBe(2);
  });

  test("same title and time on different days stay separate", () => {
    const tasks = [
      task({ date: "2026-12-27", title: "Anki 單字複習", time: "09:30", status: "done" }),
      task({ date: "2026-12-28", title: "Anki 單字複習", time: "09:30", status: "missed" }),
    ];
    expect(dedupeTasks(tasks)).toHaveLength(2);
    expect(summarize(tasks).total).toBe(2);
    expect(achievementRate(tasks)).toBe(50);
  });
});
