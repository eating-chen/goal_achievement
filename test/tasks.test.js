"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { achievementRate, summarize, dedupeTasks, addTaskUnique } = require("../achievement.js");

test("manual task and imported copy merge by date + title + start time", () => {
  const manual = { id: "m1", title: "Anki 單字複習", time: "9:30", status: "done", linkUrl: "", doneCriteria: "複習 15 分鐘" };
  const imported = { id: "c1", title: " Anki  單字複習 ", time: "09:30", status: "pending", source: "google-calendar-ics", linkUrl: "https://example.com/tracker", doneCriteria: "" };
  const { tasks, added } = addTaskUnique([manual], imported, "2026-12-27");
  assert.equal(added, false);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].status, "done"); // confirmed status survives the import
  assert.equal(tasks[0].doneCriteria, "複習 15 分鐘");
  assert.equal(tasks[0].linkUrl, "https://example.com/tracker"); // filled from imported copy
});

test("re-importing the same event never creates a second copy", () => {
  const ev = { id: "c1", title: "運動", time: "16:00", status: "pending", linkUrl: "", doneCriteria: "運動 2 小時" };
  let day = addTaskUnique([], ev, "2026-12-27").tasks;
  // Same event again, this time under a different calendar UID/id.
  const again = addTaskUnique(day, { ...ev, id: "c2" }, "2026-12-27");
  assert.equal(again.added, false);
  assert.equal(again.tasks.length, 1);
  day = again.tasks;
  assert.equal(summarize(day).total, 1);
});

test("duplicates already in storage collapse and never double-count", () => {
  const dup = [
    { title: "空英聽力", time: "14:00", status: "pending", linkUrl: "", doneCriteria: "" },
    { title: "空英聽力", time: "14:00", status: "done", linkUrl: "https://example.com", doneCriteria: "口頭摘要 3 句" },
    { title: "LeetCode 一題", time: "14:45", status: "missed", linkUrl: "", doneCriteria: "" },
  ];
  const unique = dedupeTasks(dup, "2026-12-27");
  assert.equal(unique.length, 2);
  assert.equal(unique[0].status, "done");
  assert.equal(unique[0].doneCriteria, "口頭摘要 3 句");
  assert.equal(achievementRate(dup), 50); // 1 done + 1 missed, duplicate ignored
  assert.equal(summarize(dup).total, 2);
});

test("same title and time on different days stay separate", () => {
  const tasks = [
    { date: "2026-12-27", title: "Anki 單字複習", time: "09:30", status: "done" },
    { date: "2026-12-28", title: "Anki 單字複習", time: "09:30", status: "missed" },
  ];
  assert.equal(dedupeTasks(tasks).length, 2);
  assert.equal(summarize(tasks).total, 2);
  assert.equal(achievementRate(tasks), 50);
});
