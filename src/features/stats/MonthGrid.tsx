import { holidayOf, isWeekend } from "../../lib/holidays";
import { summarize } from "../../lib/rate";
import type { Task } from "../../types/task";

interface MonthGridProps {
  year: number;
  month: number; // 1-12
  todayKey: string;
  tasksOf: (key: string) => Task[];
  onSelect: (key: string) => void;
}

/** One cell per day: colored by rate, weekends muted, Taiwan
 *  national holidays (incl. 補假） named in red. Marking only. */
export function MonthGrid({ year, month, todayKey, tasksOf, onSelect }: MonthGridProps) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = [];
  for (let d = 1; d <= daysInMonth; d += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const day = summarize(tasksOf(key));
    const rate = day.rate;
    const tone =
      rate === null || day.pending > 0 ? "" : rate >= 75 ? " great" : rate >= 50 ? " ok" : " low";
    const holiday = holidayOf(key);
    const weekend = isWeekend(key) ? " weekend" : "";
    const holidayTone = holiday ? (holiday.makeup ? " makeup" : " holiday") : "";
    cells.push(
      <button
        key={key}
        type="button"
        className={"day-cell" + (key === todayKey ? " today" : "") + tone + weekend + holidayTone}
        title={
          (holiday ? `${holiday.name}・` : "") +
          (rate === null ? `${key} 沒有任務` : `${key} 達成率 ${rate}%（待確認 ${day.pending} 項）`)
        }
        onClick={() => onSelect(key)}
      >
        <b>{d}</b>
        <span>{rate === null ? "·" : `${rate}%`}</span>
        {holiday && <span className="holiday-name">{holiday.name}</span>}
      </button>,
    );
  }
  return (
    <div className="month-grid" aria-label="本月每日達成率">
      {cells}
    </div>
  );
}
