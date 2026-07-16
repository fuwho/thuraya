// History (solid, gradient area) + AI forecast (dashed) with a widening
// confidence band and a "now" divider at the seam between the two.
export default function AreaChart({
  history,
  forecast,
  nowLabel = "",
  historyColor = "#34d399",
  forecastColor = "#f6c453",
}) {
  const W = 620;
  const H = 220;
  const P = 12;
  const TOP = 26;

  const all = [...history, ...forecast];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const range = max - min || 1;
  const n = all.length;

  const px = (i) => P + (i / (n - 1)) * (W - 2 * P);
  const py = (v) => H - P - ((v - min) / range) * (H - P - TOP);

  const histPts = history.map((v, i) => `${px(i)},${py(v)}`).join(" ");

  // Forecast line starts at the last history point so the two paths join.
  const joined = [history[history.length - 1], ...forecast];
  const fcPts = joined.map((v, j) => `${px(history.length - 1 + j)},${py(v)}`).join(" ");

  const band = joined.map((v, j) => {
    const m = range * 0.14 * (j / (joined.length - 1));
    return [px(history.length - 1 + j), py(v + m), py(v - m)];
  });
  const bandPts = [
    ...band.map(([x, u]) => `${x},${u}`),
    ...band.slice().reverse().map(([x, , l]) => `${x},${l}`),
  ].join(" ");

  const splitX = px(history.length - 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="thurayaArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={historyColor} stopOpacity="0.25" />
          <stop offset="100%" stopColor={historyColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1={P}
          x2={W - P}
          y1={TOP + (H - P - TOP) * f}
          y2={TOP + (H - P - TOP) * f}
          stroke="#e2e8f0"
          strokeDasharray="3 6"
          strokeWidth="1"
        />
      ))}

      <polygon points={`${px(0)},${H - P} ${histPts} ${splitX},${H - P}`} fill="url(#thurayaArea)" />
      <polygon points={bandPts} fill={forecastColor} opacity="0.08" />
      <polyline points={histPts} fill="none" stroke={historyColor} strokeWidth="2" strokeLinejoin="round" />
      <polyline
        points={fcPts}
        fill="none"
        stroke={forecastColor}
        strokeWidth="2"
        strokeDasharray="5 5"
        strokeLinejoin="round"
      />

      <line x1={splitX} x2={splitX} y1={TOP - 8} y2={H - P} stroke="#cbd5e1" strokeDasharray="2 4" strokeWidth="1" />
      <circle cx={splitX} cy={py(history[history.length - 1])} r="3.5" fill={historyColor} />
      {nowLabel && (
        <text x={splitX} y={TOP - 12} textAnchor="middle" fontSize="10" fill="#94a3b8">
          {nowLabel}
        </text>
      )}
    </svg>
  );
}
