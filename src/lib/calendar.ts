/**
 * Calendar browsing helpers. The month being browsed in 月曆檢視 is
 * separate state from the day selected in 每日任務: flipping months
 * must never change which day's tasks are shown.
 */
export interface YearMonth {
  year: number;
  month: number; // 1-12
}

export function monthOf(key: string): YearMonth {
  const [year, month] = key.split("-").map(Number);
  return { year, month };
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

export function isSameMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

/** "今天的任務" for today, otherwise "2 月 15 日（週一）的任務". */
export function dayTitle(key: string, todayKey: string): string {
  if (key === todayKey) return "今天的任務";
  const [year, month, day] = key.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${month} 月 ${day} 日（週${weekday}）的任務`;
}
