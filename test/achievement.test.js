"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { achievementRate, summarize, rewardFor, streak, parseIcs, extractDetails, safeLink } = require("../achievement.js");

const t = (status) => ({ title: "x", status });

test("pending tasks are excluded until confirmed at night", () => {
  assert.equal(achievementRate([t("done"), t("pending")]), 100);
  assert.equal(achievementRate([t("pending")]), null);
  assert.equal(achievementRate([]), null);
});

test("partial completion counts as half", () => {
  assert.equal(achievementRate([t("done"), t("partial"), t("missed"), t("done")]), 63);
});

test("summarize counts every status", () => {
  assert.deepEqual(summarize([t("done"), t("partial"), t("missed"), t("pending")]), {
    total: 4, done: 1, partial: 1, missed: 1, pending: 1, rate: 50,
  });
});

test("reward tiers are kind on low days", () => {
  assert.equal(rewardFor(100).tier, "perfect");
  assert.equal(rewardFor(80).tier, "great");
  assert.equal(rewardFor(50).tier, "good");
  assert.equal(rewardFor(20).tier, "gentle");
  assert.equal(rewardFor(null).tier, "pending");
});

test("streak counts consecutive 80%+ days ending today", () => {
  const days = {
    "2026-12-24": [t("done")],
    "2026-12-25": [t("done"), t("partial")], // 75% breaks the streak
    "2026-12-26": [t("done")],
  };
  assert.equal(streak(days, "2026-12-26"), 1);
  days["2026-12-25"] = [t("done")];
  assert.equal(streak(days, "2026-12-26"), 3);
});

test("parseIcs reads Google Calendar style events", () => {
  const ics = [
    "BEGIN:VCALENDAR",
    "BEGIN:VEVENT",
    "UID:abc@google.com",
    "DTSTART:20261226T113000",
    "SUMMARY:英文｜P1 AI/ML 閱讀＋英文寫作",
    "END:VEVENT",
    "BEGIN:VEVENT",
    "DTSTART;VALUE=DATE:20261227",
    "SUMMARY:All day\\, with comma",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const events = parseIcs(ics);
  assert.equal(events.length, 2);
  assert.deepEqual(events[0], {
    uid: "abc@google.com", date: "2026-12-26", time: "11:30",
    title: "英文｜P1 AI/ML 閱讀＋英文寫作",
  });
  assert.equal(events[1].title, "All day, with comma");
  assert.equal(events[1].time, "");
});

test("extractDetails splits link and done criteria from a description", () => {
  const details = extractDetails(
    "<p>讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。\n追蹤頁：https://example.com/tracker</p>"
  );
  assert.equal(details.linkUrl, "https://example.com/tracker");
  assert.equal(details.doneCriteria, "讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。");
  assert.deepEqual(extractDetails(""), { linkUrl: "", doneCriteria: "" });
  assert.equal(safeLink("javascript:alert(1)"), "");
});

test("parseIcs carries link and criteria from DESCRIPTION", () => {
  const ics = [
    "BEGIN:VCALENDAR",
    "BEGIN:VEVENT",
    "DTSTART:20261226T113000",
    "SUMMARY:英文｜P1 AI/ML 閱讀＋英文寫作",
    "DESCRIPTION:讀一篇短篇專業英文素材；產出 120–150 字工作摘要\\n追蹤頁：https://example.com/tracker",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const [event] = parseIcs(ics);
  assert.equal(event.linkUrl, "https://example.com/tracker");
  assert.equal(event.doneCriteria, "讀一篇短篇專業英文素材；產出 120–150 字工作摘要");
});
