export default function Gauge({ value = 0, size = 140 }) {
  const R = 54;
  const C = 2 * Math.PI * R;
  const color = value >= 67 ? "#fb7185" : value >= 40 ? "#D4AF37" : "#4DA3FF";
  return (
    <svg viewBox="0 0 132 132" style={{ width: size, height: size }} dir="ltr" aria-hidden>
      <circle cx="66" cy="66" r={R} fill="none" stroke="rgba(199,210,227,0.12)" strokeWidth="9" />
      <circle
        cx="66" cy="66" r={R} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${(C * value) / 100} ${C}`} transform="rotate(-90 66 66)"
        style={{ transition: "stroke-dasharray 0.7s ease" }}
      />
      <text x="66" y="62" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="700">{value}</text>
      <text x="66" y="83" textAnchor="middle" fill="#6b7c99" fontSize="11">/ 100</text>
    </svg>
  );
}
