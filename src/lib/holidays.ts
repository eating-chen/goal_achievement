/**
 * Taiwan national holidays (國定假日) including make-up days (補假),
 * 2026-2027. Source: 行政院人事行政總處「政府行政機關辦公日曆表」
 * (115 年 / 116 年, https://www.dgpa.gov.tw) under the
 * 《紀念日及節日實施條例》: a holiday on Saturday is made up the
 * Friday before, on Sunday the Monday after; no make-up workdays.
 *
 * Marking only — holidays never affect the achievement rate.
 * Update yearly when the next office calendar is announced.
 */

export interface Holiday {
  name: string;
  /** True for 補假 days shifted from a weekend holiday. */
  makeup: boolean;
}

const HOLIDAYS: Record<string, Holiday> = {
  // 2026 （民國 115 年）
  "2026-01-01": { name: "開國紀念日", makeup: false },
  "2026-02-15": { name: "小年夜", makeup: false },
  "2026-02-16": { name: "農曆除夕", makeup: false },
  "2026-02-17": { name: "春節初一", makeup: false },
  "2026-02-18": { name: "春節初二", makeup: false },
  "2026-02-19": { name: "春節初三", makeup: false },
  "2026-02-20": { name: "小年夜補假", makeup: true },
  "2026-02-27": { name: "和平紀念日補假", makeup: true },
  "2026-02-28": { name: "和平紀念日", makeup: false },
  "2026-04-03": { name: "兒童節補假", makeup: true },
  "2026-04-04": { name: "兒童節", makeup: false },
  "2026-04-05": { name: "清明節", makeup: false },
  "2026-04-06": { name: "清明節補假", makeup: true },
  "2026-05-01": { name: "勞動節", makeup: false },
  "2026-06-19": { name: "端午節", makeup: false },
  "2026-09-25": { name: "中秋節", makeup: false },
  "2026-09-28": { name: "孔子誕辰紀念日／教師節", makeup: false },
  "2026-10-09": { name: "國慶日補假", makeup: true },
  "2026-10-10": { name: "國慶日", makeup: false },
  "2026-10-25": { name: "臺灣光復暨金門古寧頭大捷紀念日", makeup: false },
  "2026-10-26": { name: "光復節補假", makeup: true },
  "2026-12-25": { name: "行憲紀念日", makeup: false },
  // 2027 （民國 116 年）
  "2027-01-01": { name: "開國紀念日", makeup: false },
  "2027-02-04": { name: "小年夜", makeup: false },
  "2027-02-05": { name: "農曆除夕", makeup: false },
  "2027-02-06": { name: "春節初一", makeup: false },
  "2027-02-07": { name: "春節初二", makeup: false },
  "2027-02-08": { name: "春節初三", makeup: false },
  "2027-02-09": { name: "春節補假", makeup: true },
  "2027-02-10": { name: "春節補假", makeup: true },
  "2027-02-28": { name: "和平紀念日", makeup: false },
  "2027-03-01": { name: "和平紀念日補假", makeup: true },
  "2027-04-04": { name: "兒童節", makeup: false },
  "2027-04-05": { name: "清明節", makeup: false },
  "2027-04-06": { name: "兒童節補假", makeup: true },
  "2027-04-30": { name: "勞動節補假", makeup: true },
  "2027-05-01": { name: "勞動節", makeup: false },
  "2027-06-09": { name: "端午節", makeup: false },
  "2027-09-15": { name: "中秋節", makeup: false },
  "2027-09-28": { name: "孔子誕辰紀念日／教師節", makeup: false },
  "2027-10-10": { name: "國慶日", makeup: false },
  "2027-10-11": { name: "國慶日補假", makeup: true },
  "2027-10-25": { name: "臺灣光復暨金門古寧頭大捷紀念日", makeup: false },
  "2027-12-24": { name: "行憲紀念日補假", makeup: true },
  "2027-12-25": { name: "行憲紀念日", makeup: false },
  "2027-12-31": { name: "開國紀念日補假", makeup: true },
};

/** Holiday for a date key "YYYY-MM-DD", or null on a normal day. */
export function holidayOf(key: string): Holiday | null {
  return HOLIDAYS[key] ?? null;
}

/** Saturday/Sunday check for a date key (visual distinction only). */
export function isWeekend(key: string): boolean {
  const weekday = new Date(key + "T00:00:00").getDay();
  return weekday === 0 || weekday === 6;
}
