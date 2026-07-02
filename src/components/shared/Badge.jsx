const palettes = {
  emerald: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
  amber: "border-star-400/30 bg-star-400/10 text-star-300",
  rose: "border-rose-400/30 bg-rose-500/10 text-rose-300",
  sky: "border-sky-400/30 bg-sky-500/10 text-sky-300",
  slate: "border-slate-400/20 bg-slate-500/10 text-slate-300",
};

export default function Badge({ color = "slate", icon: Icon, children, className = "" }) {
  return (
    <span className={`chip ${palettes[color]} ${className}`}>
      {Icon && <Icon size={12} strokeWidth={2.5} />}
      {children}
    </span>
  );
}
