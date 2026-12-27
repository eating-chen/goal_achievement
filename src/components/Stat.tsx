interface StatProps {
  label: string;
  value: string;
  detail: string;
}

/** One number in the stats row: label, big value, small detail. */
export function Stat({ label, value, detail }: StatProps) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}
