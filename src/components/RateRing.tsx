interface RateRingProps {
  /** 0-100, or null when there are no tasks yet. */
  rate: number | null;
  label: string;
  detail: string;
}

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** SVG achievement ring for the overview dashboard. */
export function RateRing({ rate, label, detail }: RateRingProps) {
  const filled = rate === null ? 0 : (rate / 100) * CIRCUMFERENCE;
  return (
    <div className="rate-ring">
      <svg viewBox="0 0 128 128" role="img" aria-label={`${label} ${rate ?? "—"}%`}>
        <circle className="ring-track" cx="64" cy="64" r={RADIUS} />
        <circle
          className="ring-fill"
          cx="64"
          cy="64"
          r={RADIUS}
          strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
          transform="rotate(-90 64 64)"
        />
        <text className="ring-value" x="64" y="62" textAnchor="middle">
          {rate === null ? "—" : `${rate}%`}
        </text>
        <text className="ring-label" x="64" y="82" textAnchor="middle">
          {label}
        </text>
      </svg>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}
