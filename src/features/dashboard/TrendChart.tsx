import type { TrendPoint } from "../../lib/dashboard";

interface TrendChartProps {
  points: TrendPoint[];
}

/** Last-14-days achievement bars with a 75% target line.
 *  Unsettled days render as an empty slot, never as 0%. */
export function TrendChart({ points }: TrendChartProps) {
  const settled = points.filter((p) => p.rate !== null);
  const average = settled.length
    ? Math.round(settled.reduce((sum, p) => sum + (p.rate ?? 0), 0) / settled.length)
    : null;
  const reached = settled.filter((p) => (p.rate ?? 0) >= 75).length;

  return (
    <section className="card chart" aria-label="近 14 天達成率">
      <div className="row between">
        <h2>近 14 天達成率</h2>
        <span className="stat-detail">
          {average === null ? "尚無結算紀錄" : `平均 ${average}%・達標 ${reached}/${settled.length} 天`}
        </span>
      </div>
      <div className="trend">
        <div className="trend-target" style={{ bottom: "75%" }} aria-hidden="true">
          <span>75%</span>
        </div>
        {points.map((point) => (
          <div className="trend-col" key={point.key} title={
            point.rate === null ? `${point.key} 未結算` : `${point.key} 達成率 ${point.rate}%`
          }>
            <span className="trend-value">{point.rate === null ? "" : `${point.rate}`}</span>
            <div className="trend-slot">
              {point.rate !== null && (
                <div
                  className={"trend-bar" + (point.isToday ? " today" : "") +
                    (point.rate >= 75 ? " great" : point.rate >= 50 ? " ok" : " low")}
                  style={{ height: `${Math.max(point.rate, 3)}%` }}
                />
              )}
            </div>
            <span className="trend-day">{Number(point.key.slice(8, 10))}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
