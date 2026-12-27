import { summarize } from "../../lib/rate";
import type { Task } from "../../types/task";

interface MonthGridProps {
  year: number;
  month: number; // 1-12
  todayKey: string;
  tasksOf: (key: string) => Task[];
  onSelect: (key: string) => void;
}

/** One cell per day of the month, colored by that day's rate. */
export function MonthGrid({ year, month, todayKey, tasksOf, onSelect }: MonthGridProps) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = [];
  for (let d = 1; d <= daysInMonth; d += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const day = summarize(tasksOf(key));
    const rate = day.rate;
    const tone =
      rate === null || day.pending > 0 ? "" : rate >= 75 ? " great" : rate >= 50 ? " ok" : " low";
    cells.push(
      <button
        key={key}
        type="button"
        className={"day-cell" + (key === todayKey ? " today" : "") + tone}
        title={rate === null ? `${key} 沒有任務` : `${key} 達成率 ${rate}%（待確認 ${day.pending} 項）`}
        onClick={() => onSelect(key)}
      >
        <b>{d}</b>
        <span>{rate === null ? "·" : `${rate}%`}</span>
      </button>,
    );
  }
  return (
    <div className="month-grid" aria-label="本月每日達成率">
      {cells}
    </div>
  );
}
