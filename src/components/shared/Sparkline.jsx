export default function Sparkline({
  data,
  width = 110,
  height = 34,
  stroke = "#34d399",
  strokeWidth = 1.5,
  fill = false,
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - 3 - ((v - min) / range) * (height - 6),
  ]);
  const line = pts.map((p) => p.join(",")).join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {fill && <polygon points={`0,${height} ${line} ${width},${height}`} fill={stroke} opacity="0.12" />}
      <polyline
        points={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
