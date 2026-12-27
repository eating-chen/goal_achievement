"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { achievementRate, summarize, rewardFor, claimReward, monthRate, streak } = require("../achievement.js");

// Distinct titles: tasks are identified by date + title + start time,
// so placeholders sharing one title would (correctly) dedupe into one.
let seq = 0;
const t = (status) => ({ title: `task-${++seq}`, status });
const day = (...statuses) => statuses.map(t);

test("denominator is every task of the day: 1 of 7 done is 14%, not 100%", () => {
  assert.equal(achievementRate(day("done", "pending", "pending", "pending", "pending", "pending", "pending")), 14);
  assert.equal(achievementRate(day("done", "pending")), 50);
  assert.equal(achievementRate(day("pending")), 0);
  assert.equal(achievementRate([]), null);
});

test("excluded tasks leave the denominator entirely", () => {
  assert.equal(achievementRate(day("done", "excluded", "excluded")), 100);
  assert.equal(achievementRate(day("excluded")), null);
  assert.deepEqual(summarize(day("done", "partial", "missed", "pending", "excluded")), {
    total: 4, done: 1, partial: 1, missed: 1, pending: 1, excluded: 1, rate: 38,
  });
});

test("partial completion counts as half", () => {
  assert.equal(achievementRate(day("done", "partial", "missed", "done")), 63);
});

test("reward tiers at 25/50/75/100 boundaries", () => {
  assert.equal(rewardFor(24).tier, "gentle");
  assert.equal(rewardFor(25).tier, "starter");
  assert.equal(rewardFor(49).tier, "starter");
  assert.equal(rewardFor(50).tier, "encouragement");
  assert.equal(rewardFor(74).tier, "encouragement");
  assert.equal(rewardFor(75).tier, "small");
  assert.equal(rewardFor(99).tier, "small");
  assert.equal(rewardFor(100).tier, "perfect");
  assert.equal(rewardFor(null).tier, "pending");
});

test("reward cannot be claimed while tasks are still pending", () => {
  const result = claimReward(day("done", "done", "done", "pending"), false);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "pending");
  assert.equal(result.pending, 1);
});

test("claiming a higher tier than earned is blocked", () => {
  const tasks = day("done", "done", "done", "missed"); // 75%
  const greedy = claimReward(tasks, false, "perfect");
  assert.equal(greedy.ok, false);
  assert.equal(greedy.reason, "tier-too-high");
  assert.equal(greedy.reward.tier, "small"); // tells you what you did earn
  const fair = claimReward(tasks, false, "small");
  assert.equal(fair.ok, true);
  assert.equal(fair.rate, 75);
});

test("claim succeeds once, then repeats and low days are blocked", () => {
  assert.equal(claimReward(day("done"), false).ok, true);
  assert.equal(claimReward(day("done"), true).reason, "already-claimed");
  assert.equal(claimReward(day("missed", "missed", "missed", "partial"), false).reason, "below-tier"); // 13%
  assert.equal(claimReward([], false).reason, "no-tasks");
});

test("month rate counts confirmed days plus today, not future pending", () => {
  const days = {
    "2026-12-20": day("done", "done"), // confirmed: 2/2
    "2026-12-21": day("done", "pending"), // past, unconfirmed: skipped
    "2026-12-27": day("done", "pending", "pending", "pending"), // today: 1/4
    "2026-12-28": day("pending", "pending"), // future: skipped
  };
  assert.equal(monthRate(days, "2026-12-", "2026-12-27"), 50); // (2+1)/(2+4)
  assert.equal(monthRate({}, "2026-12-", "2026-12-27"), null);
});

test("streak counts consecutive confirmed 75%+ days ending today", () => {
  const days = {
    "2026-12-24": day("done"),
    "2026-12-25": day("done", "partial"), // 75% still counts
    "2026-12-26": day("done"),
  };
  assert.equal(streak(days, "2026-12-26"), 3);
  days["2026-12-25"] = day("done", "missed"); // 50% breaks it
  assert.equal(streak(days, "2026-12-26"), 1);
  days["2026-12-26"] = day("done", "pending"); // unconfirmed today breaks it
  assert.equal(streak(days, "2026-12-26"), 0);
});
