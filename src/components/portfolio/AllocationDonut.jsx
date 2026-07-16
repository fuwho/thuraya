// Donut chart of portfolio allocation by asset class (SVG, no deps).
// segments: [{ key, label, weight (0-1), color }]
export default function AllocationDonut({ segments, centerLabel, centerSub }) {
  const R = 62;
  const C = 2 * Math.PI * R;
  let acc = 0;

  return (
    <svg viewBox="0 0 170 170" className="h-40 w-40" role="img" aria-hidden="true">
      <g transform="rotate(-90 85 85)">
        <circle cx="85" cy="85" r={R} fill="none" stroke="#e2e8f0" strokeWidth="16" />
        {segments.map((s) => {
          const len = s.weight * C;
          const el = (
            <circle
              key={s.key}
              cx="85"
              cy="85"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-acc}
              strokeLinecap="butt"
            />
          );
          acc += len;
          return el;
        })}
      </g>
      {centerLabel && (
        <text x="85" y="82" textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="700">
          {centerLabel}
        </text>
      )}
      {centerSub && (
        <text x="85" y="100" textAnchor="middle" fill="#94a3b8" fontSize="10">
          {centerSub}
        </text>
      )}
    </svg>
  );
}
