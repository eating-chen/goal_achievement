import type { StatusSlice } from "../../lib/dashboard";

interface StatusDonutProps {
  slices: StatusSlice[];
}

const COLORS: Record<StatusSlice["status"], string> = {
  done: "var(--done)",
  partial: "var(--partial)",
  missed: "var(--missed)",
  pending: "#5a6486",
};
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** This month's task status distribution as an SVG donut. */
export function StatusDonut({ slices }: StatusDonutProps) {
  const total = slices.reduce((sum, s) => sum + s.count, 0);
  let offset = 0;
  const arcs = slices
    .filter((s) => s.count > 0)
    .map((slice) => {
      const length = total ? (slice.count / total) * CIRCUMFERENCE : 0;
      const arc = (
        <circle
          key={slice.status}
          className="donut-arc"
          cx="64"
          cy="64"
          r={RADIUS}
          stroke={COLORS[slice.status]}
          strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
          strokeDashoffset={-offset}
          transform="rotate(-90 64 64)"
        />
      );
      offset += length;
      return arc;
    });

  return (
    <section className="card chart" aria-label="本月任務狀態分布">
      <h2>本月任務狀態</h2>
      {total === 0 ? (
        <p className="empty">這個月還沒有計入的任務。</p>
      ) : (
        <div className="donut-row">
          <svg viewBox="0 0 128 128" role="img" aria-label={`共 ${total} 項任務`}>
            <circle className="ring-track" cx="64" cy="64" r={RADIUS} />
            {arcs}
            <text className="ring-value" x="64" y="62" textAnchor="middle">{total}</text>
            <text className="ring-label" x="64" y="82" textAnchor="middle">項任務</text>
          </svg>
          <ul className="legend">
            {slices.map((slice) => (
              <li key={slice.status}>
                <span className="legend-dot" style={{ background: COLORS[slice.status] }} />
                {slice.label} {slice.count} 項
                {total ? `（${Math.round((slice.count / total) * 100)}%）` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
