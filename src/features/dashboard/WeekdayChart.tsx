import type { WeekdayAverage } from "../../lib/dashboard";

interface WeekdayChartProps {
  averages: WeekdayAverage[];
}

/** Average achievement rate per weekday, Monday first. */
export function WeekdayChart({ averages }: WeekdayChartProps) {
  const ordered = [...averages.slice(1), averages[0]];
  return (
    <section className="card chart" aria-label="各星期平均達成率">
      <h2>各星期平均達成率</h2>
      <div className="weekday">
        {ordered.map((item) => (
          <div
            className="trend-col"
            key={item.weekday}
            title={item.average === null
              ? `星期${item.label} 尚無結算紀錄`
              : `星期${item.label} 平均 ${item.average}%（${item.days} 天）`}
          >
            <span className="trend-value">{item.average === null ? "" : `${item.average}`}</span>
            <div className="trend-slot">
              {item.average !== null && (
                <div
                  className={"trend-bar" + (item.average >= 75 ? " great" : item.average >= 50 ? " ok" : " low")}
                  style={{ height: `${Math.max(item.average, 3)}%` }}
                />
              )}
            </div>
            <span className="trend-day">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
