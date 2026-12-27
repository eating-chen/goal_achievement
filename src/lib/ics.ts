import { toKey } from "./core";

/**
 * Google Calendar .ics import: a minimal VEVENT parser plus
 * splitting an event description into a related link and the
 * "what counts as done" criteria.
 */

export interface IcsEvent {
  uid?: string;
  title: string;
  date: string;
  time: string;
  linkUrl?: string;
  doneCriteria?: string;
}

/** Only http(s) links are ever rendered as clickable. */
export function safeLink(value: string | undefined): string {
  const text = String(value || "").trim();
  return /^https?:\/\/[^\s<>"']+$/i.test(text) ? text : "";
}

/**
 * Example description:
 *   "讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。\n追蹤頁：https://…"
 * becomes { linkUrl: "https://…", doneCriteria: "讀一篇…先自己寫再修正。" }
 */
export function extractDetails(
  description: string,
  explicitUrl?: string,
): { linkUrl: string; doneCriteria: string } {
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

interface RawEvent extends Partial<IcsEvent> {
  description?: string;
  url?: string;
}

/** Minimal .ics parser: enough for Google Calendar exports. */
export function parseIcs(text: string): IcsEvent[] {
  const unfolded = String(text).replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "");
  const events: IcsEvent[] = [];
  let current: RawEvent | null = null;
  for (const rawLine of unfolded.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "BEGIN:VEVENT") current = {};
    else if (line === "END:VEVENT") {
      if (current?.title && current.date) {
        const details = extractDetails(current.description || "", current.url || "");
        const event: IcsEvent = {
          title: current.title,
          date: current.date,
          time: current.time || "",
        };
        if (current.uid) event.uid = current.uid;
        if (details.linkUrl) event.linkUrl = details.linkUrl;
        if (details.doneCriteria) event.doneCriteria = details.doneCriteria;
        events.push(event);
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

function parseIcsDate(value: string): { date: string; time: string } | null {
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

function unescapeIcs(value: string): string {
  return value
    .replace(/\\n/gi, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}
