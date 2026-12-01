"use client";

import { useSignalStats } from "@/hooks/useSignals";
import { fmtPct } from "@/lib/format";
import { useSignalsFilters } from "./SignalsFilterContext";

export function SignalsDisclaimer() {
  const { period } = useSignalsFilters();
  const { data } = useSignalStats(period);
  const perf = data?.performance;
  return (
    <div className="flex max-w-[850px] flex-col gap-3">
      {perf && perf.totalClosed > 0 && (
        <p className="text-[14px] text-pb-text">
          Track record in this period: {perf.totalClosed} closed signal{perf.totalClosed === 1 ? "" : "s"} · {perf.winRate?.toFixed(0)}% finished in profit · average return {fmtPct(perf.avgReturn)}
        </p>
      )}
      <p className="text-[14px] leading-[17px] text-pb-muted">
        Returns are measured from the published entry reference to the published exit, equal-weighted, excluding commissions, spreads, slippage and taxes. They are hypothetical and do not represent the result of any actual account.
      </p>
    </div>
  );
}
