import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { fmtChange, fmtPrice, useLiveQuotes } from "../../hooks/useLiveQuotes";

// Pinned dir="ltr": price tapes read left-to-right even in Arabic UIs.
export default function TickerBar() {
  const quotes = useLiveQuotes(2000);
  const loop = [...quotes, ...quotes]; // duplicated content = seamless marquee

  return (
    <div className="relative overflow-hidden border-b border-slate-200 bg-slate-50" dir="ltr">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {loop.map((q, i) => {
          const up = q.change >= 0;
          return (
            <div
              key={`${q.id}-${i}`}
              className="flex items-center gap-2 whitespace-nowrap border-e border-slate-200 px-5 py-2 text-xs"
            >
              <span className="font-semibold text-slate-500">{q.symbol}</span>
              <span className="font-semibold tabular-nums text-slate-900">
                {fmtPrice(q.price, q.decimals)}
              </span>
              <span
                className={`flex items-center gap-0.5 tabular-nums ${
                  up ? "text-emerald-600" : "text-rose-600"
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
