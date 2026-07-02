import { useEffect, useState } from "react";
import { baseQuotes } from "../data/mockData";

// Bounded random walk over the base quotes — simulates a live market feed.
export function useLiveQuotes(intervalMs = 2000) {
  const [quotes, setQuotes] = useState(baseQuotes);

  useEffect(() => {
    const id = setInterval(() => {
      setQuotes((prev) =>
        prev.map((q) => {
          const drift = (Math.random() - 0.5) * 2 * q.volatility;
          return {
            ...q,
            price: q.price * (1 + drift),
            change: q.change + drift * 100,
          };
        })
      );
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return quotes;
}

export const fmtPrice = (v, d) =>
  v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export const fmtChange = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
