"use strict";

/**
 * Pure achievement logic for Goal Achievement.
 * Works in the browser (window.GoalAchievement) and in Node (module.exports),
 * so the same rules that power the UI are covered by tests.
 *
 * Status weights: done = 1, partial = 0.5, missed = 0.
 * Pending tasks are not counted until the user confirms them at night,
 * so an unconfirmed day never silently inflates or deflates the rate.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GoalAchievement = api;
})(typeof self !== "undefined" ? self : this, function () {
  const WEIGHTS = { done: 1, partial: 0.5, missed: 0 };

  function isConfirmed(task) {
    return Object.prototype.hasOwnProperty.call(WEIGHTS, task.status);
  }

  /** Achievement rate (0-100) over confirmed tasks; null when none confirmed. */
  function achievementRate(tasks) {
    const confirmed = tasks.filter(isConfirmed);
    if (confirmed.length === 0) return null;
    const score = confirmed.reduce((sum, t) => sum + WEIGHTS[t.status], 0);
    return Math.round((score / confirmed.length) * 100);
  }

  function summarize(tasks) {
    return {
      total: tasks.length,
      done: tasks.filter((t) => t.status === "done").length,
      partial: tasks.filter((t) => t.status === "partial").length,
      missed: tasks.filter((t) => t.status === "missed").length,
      pending: tasks.filter((t) => !isConfirmed(t)).length,
      rate: achievementRate(tasks),
    };
  }

  /**
   * Small, kind rewards decided by the secretary.
   * Low days get encouragement and a smaller next step, never punishment.
   */
  function rewardFor(rate) {
    if (rate === null || rate === undefined) {
      return { tier: "pending", emoji: "🌙", title: "等待今晚確認", text: "先把今天的任務逐項確認，達成率和 reward 就會出現。" };
    }
    if (rate >= 100) return { tier: "perfect", emoji: "🌸", title: "完美日獎勵", text: "今晚可以安心放鬆 30 分鐘，做一件純粹開心的事，不用有罪惡感。" };
    if (rate >= 80) return { tier: "great", emoji: "⭐", title: "高達成獎勵", text: "給自己一杯喜歡的飲料或一份小點心，你值得。" };
    if (rate >= 50) return { tier: "good", emoji: "🍵", title: "努力獎勵", text: "泡杯熱茶、休息 10 分鐘。明天挑最重要的一件先做就好。" };
    return { tier: "gentle", emoji: "🌱", title: "重新出發", text: "今天辛苦了，不用懲罰自己。明天只先鎖定 1 件最重要的事。" };
  }

  /** Consecutive days (ending at `endKey`, inclusive) with rate >= threshold. */
  function streak(daysByKey, endKey, threshold) {
    const min = threshold === undefined ? 80 : threshold;
    let count = 0;
    const cursor = new Date(endKey + "T00:00:00");
    for (;;) {
      const key = toKey(cursor);
      const rate = achievementRate(daysByKey[key] || []);
      if (rate === null || rate < min) break;
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function toKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /** Minimal .ics parser: enough for Google Calendar exports (VEVENT/SUMMARY/DTSTART). */
  function parseIcs(text) {
    const unfolded = String(text).replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "");
    const events = [];
    let current = null;
    for (const rawLine of unfolded.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line === "BEGIN:VEVENT") current = {};
      else if (line === "END:VEVENT") {
        if (current && current.title && current.date) {
          const details = extractDetails(current.description || "", current.url || "");
          if (details.linkUrl) current.linkUrl = details.linkUrl;
          if (details.doneCriteria) current.doneCriteria = details.doneCriteria;
          delete current.description;
          delete current.url;
          events.push(current);
        }
        current = null;
      } else if (current) {
        const sep = line.indexOf(":");
        if (sep < 0) continue;
        const name = line.slice(0, sep).split(";")[0].toUpperCase();
        const value = line.slice(sep + 1);
        if (name === "SUMMARY") current.title = unescapeIcs(value);
        if (name === "DTSTART") {
          const parsed = parseIcsDate(value.trim());
          if (parsed) Object.assign(current, parsed);
        }
        if (name === "UID") current.uid = value.trim();
        if (name === "DESCRIPTION") current.description = unescapeIcs(value);
        if (name === "URL") current.url = value.trim();
      }
    }
    return events;
  }

  function parseIcsDate(value) {
    const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
    if (!m) return null;
    const [, y, mo, d, hh, mm, , z] = m;
    if (hh === undefined) return { date: `${y}-${mo}-${d}`, time: "" };
    if (z) {
      const utc = new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mm));
      return {
        date: toKey(utc),
        time: `${String(utc.getHours()).padStart(2, "0")}:${String(utc.getMinutes()).padStart(2, "0")}`,
      };
    }
    return { date: `${y}-${mo}-${d}`, time: `${hh}:${mm}` };
  }

  function unescapeIcs(value) {
    return value.replace(/\\n/gi, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim();
  }

  /** Only http(s) links are ever rendered as clickable. */
  function safeLink(value) {
    const text = String(value || "").trim();
    return /^https?:\/\/[^\s<>"']+$/i.test(text) ? text : "";
  }

  /**
   * Split a calendar event description into a related link and the
   * "what counts as done" criteria. Example description:
   *   "讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。\n追蹤頁：https://…"
   * becomes { linkUrl: "https://…", doneCriteria: "讀一篇…先自己寫再修正。" }
   */
  function extractDetails(description, explicitUrl) {
    const plain = String(description || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">");
    const urls = plain.match(/https?:\/\/[^\s<>"')]+/gi) || [];
    const linkUrl = safeLink(explicitUrl) || safeLink(urls[0] || "");
    let criteria = plain;
    for (const url of urls) criteria = criteria.split(url).join(" ");
    criteria = criteria
      .replace(/(追蹤頁|相關連結|連結|link)\s*[:：]?\s*$/gim, "")
      .replace(/\s*\n\s*/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    return { linkUrl, doneCriteria: criteria };
  }

  return { WEIGHTS, isConfirmed, achievementRate, summarize, rewardFor, streak, toKey, parseIcs, extractDetails, safeLink };
});
