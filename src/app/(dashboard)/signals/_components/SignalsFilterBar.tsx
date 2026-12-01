"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SignalPeriod } from "@/services/signals.service";
import { ASSET_OPTIONS, PERIOD_OPTIONS, SIDE_OPTIONS, useSignalsFilters } from "./SignalsFilterContext";

/** One filter bar drives both the top cards and the All Signals table. */
export function SignalsFilterBar() {
  const { side, setSide, asset, setAsset, period, setPeriod } = useSignalsFilters();
  const chips = [
    ...SIDE_OPTIONS.map((o) => ({ label: o.label, hint: o.value === "all" ? "Buy and sell signals" : o.value === "BUY" ? "Signals that profit when price rises" : "Signals that profit when price falls", on: side === o.value, click: () => setSide(o.value) })),
    ...ASSET_OPTIONS.map((o) => ({ label: o.label, hint: o.value === "all" ? "Stocks and ETFs" : `${o.label} signals only`, on: asset === o.value, click: () => setAsset(o.value) })),
  ];
  return (
    <div className="flex min-h-[66px] flex-wrap items-center justify-between gap-3 rounded-[8px] border border-pb-line bg-pb-card px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-2 text-[10px] tracking-[0.2em] text-pb-muted">FILTER</span>
        {chips.map((c, i) => (
          <button
            key={`${c.label}-${i}`}
            type="button"
            title={c.hint}
            onClick={c.click}
            className={cn(
              "h-[30px] rounded-[4px] border px-3 text-[13px] font-semibold",
              c.on ? "border-pb-gold-dark bg-[rgba(231,192,66,0.12)] text-pb-gold" : "border-pb-line bg-pb-surface text-pb-text"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
      <label className="relative flex h-[30px] items-center rounded-[4px] border border-pb-line bg-pb-surface text-[12px] font-semibold text-pb-text">
        <span className="sr-only">Published within</span>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as SignalPeriod)}
          className="h-full cursor-pointer appearance-none bg-transparent pl-3 pr-8 outline-none"
        >
          {PERIOD_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-pb-surface text-pb-text">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 size-3" />
      </label>
    </div>
  );
}
