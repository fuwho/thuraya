const TONES = {
  high: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  medium: "border-gold/30 bg-gold/10 text-gold",
  low: "border-azure/30 bg-azure/10 text-azure",
  gold: "border-gold/30 bg-gold/10 text-gold",
  azure: "border-azure/30 bg-azure/10 text-azure",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  neutral: "border-silver/15 text-silver-400",
};

export default function Badge({ tone = "neutral", children, className = "" }) {
  return <span className={`chip ${TONES[tone] || TONES.neutral} ${className}`}>{children}</span>;
}
