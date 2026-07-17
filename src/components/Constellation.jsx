// The Thuraya (Pleiades) mark: 7 stars — 6 outer modules + 1 gold core.
// `active` highlights a module's star; `analyzing` pulses them in sequence.
const STARS = [
  [18, 22], [35, 12], [65, 13], [83, 25], [70, 44], [29, 45], // 0..5 modules
  [50, 30], // 6 = core
];
const CORE = STARS[6];

export default function Constellation({ active = -1, analyzing = false, className = "" }) {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true">
      <g className={analyzing ? "cst-anim" : ""}>
        {STARS.slice(0, 6).map(([x, y], i) => (
          <line key={`l${i}`} x1={CORE[0]} y1={CORE[1]} x2={x} y2={y} className="cst-line" />
        ))}
        {STARS.map(([x, y], i) => {
          const isCore = i === 6;
          const isActive = i === active;
          const lit = isCore || isActive;
          return (
            <g key={i}>
              {lit && <circle cx={x} cy={y} r={isCore ? 5 : 4} fill="#D4AF37" opacity="0.14" />}
              <circle
                cx={x}
                cy={y}
                r={isCore ? 2.4 : isActive ? 2.1 : 1.5}
                className={`cst-star ${isCore ? "core" : ""} ${isActive ? "active" : ""}`}
                style={{
                  animationDelay: `${i * 0.16}s`,
                  filter: lit
                    ? "drop-shadow(0 0 3px rgba(212,175,55,0.85))"
                    : "drop-shadow(0 0 2px rgba(199,210,227,0.5))",
                }}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
