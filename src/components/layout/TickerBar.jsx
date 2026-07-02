import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { fmtChange, fmtPrice, useLiveQuotes } from "../../hooks/useLiveQuotes";

// Pinned dir="ltr": price tapes read left-to-right even in Arabic UIs.
export default function TickerBar() {
  const quotes = useLiveQuotes(2000);
  const loop = [...quotes, ...quotes]; // duplicated content = seamless marquee

  return (
    <div className="relative overflow-hidden border-b border-white/5 bg-night-900/60" dir="ltr">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {loop.map((q, i) => {
          const up = q.change >= 0;
          return (
            <div
              key={`${q.id}-${i}`}
              className="flex items-center gap-2 whitespace-nowrap border-e border-white/5 px-5 py-2 text-xs"
            >
              <span className="font-semibold text-slate-400">{q.symbol}</span>
              <span className="font-semibold tabular-nums text-slate-100">
                {fmtPrice(q.price, q.decimals)}
              </span>
              <span
                className={`flex items-center gap-0.5 tabular-nums ${
                  up ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {fmtChange(q.change)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
