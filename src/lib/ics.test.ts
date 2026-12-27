import { describe, expect, test } from "vitest";
import { extractDetails, parseIcs, safeLink } from "./ics";

describe("ics import", () => {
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
    expect(events).toHaveLength(2);
    expect(events[0]).toEqual({
      uid: "abc@google.com",
      date: "2026-12-26",
      time: "11:30",
      title: "英文｜P1 AI/ML 閱讀＋英文寫作",
    });
    expect(events[1].title).toBe("All day, with comma");
    expect(events[1].time).toBe("");
  });

  test("extractDetails splits link and done criteria from a description", () => {
    const details = extractDetails(
      "<p>讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。\n追蹤頁：https://example.com/tracker</p>",
    );
    expect(details.linkUrl).toBe("https://example.com/tracker");
    expect(details.doneCriteria).toBe("讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。");
    expect(extractDetails("")).toEqual({ linkUrl: "", doneCriteria: "" });
    expect(safeLink("javascript:alert(1)")).toBe("");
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
    expect(event.linkUrl).toBe("https://example.com/tracker");
    expect(event.doneCriteria).toBe("讀一篇短篇專業英文素材；產出 120–150 字工作摘要");
  });
});
