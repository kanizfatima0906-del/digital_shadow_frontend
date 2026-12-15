export default function ScoreGauge({ score, level, size = 84 }) {
  const numeric = Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (numeric / 100) * circumference;

  const normalized = level?.toLowerCase();
  const strokeColor = normalized === 'critical'
    ? '#f87171'
    : normalized === 'high'
      ? '#fb7185'
      : normalized === 'moderate'
        ? '#fbbf24'
        : '#14f1d9';

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={Number.isFinite(score) ? strokeColor : 'rgba(148, 163, 184, 0.25)'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={Number.isFinite(score) ? dashOffset : circumference}
          style={{
            filter: Number.isFinite(score) ? `drop-shadow(0 0 8px ${strokeColor}66)` : 'none',
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold tracking-tight text-white">
          {Number.isFinite(score) ? numeric : '—'}
        </span>
        {Number.isFinite(score) && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">/100</span>
        )}
      </div>
    </div>
  );
}
