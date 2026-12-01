"use client";

import { PanelEmpty, PanelError, PanelLoading } from "../../_components/shared/QueryState";
import { fmtPct } from "@/lib/format";
import { useSectors } from "@/hooks/useMarketData";

export function SectorBreadthCard() {
  const { data: res, isLoading, isError, refetch } = useSectors();
  const sectors = res?.data ?? [];
  const max = Math.max(0.01, ...sectors.map((s) => Math.abs(s.percentChange)));
  return (
    <section className="flex flex-1 flex-col gap-3 rounded-[12px] border border-white/10 bg-[#101010] p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-medium text-pb-text">Sector Performance</h2>
        <span className="text-[11px] text-pb-muted">1D %</span>
      </div>
      {isLoading ? (
        <PanelLoading rows={6} />
      ) : isError ? (
        <PanelError onRetry={() => refetch()} />
      ) : sectors.length === 0 ? (
        <PanelEmpty>Sector data is temporarily unavailable.</PanelEmpty>
      ) : (
        <>
          <ul className="flex flex-1 flex-col justify-between gap-2">
            {sectors.map((s) => {
              const down = s.percentChange < 0;
              return (
                <li key={s.symbol} className="flex items-center gap-4 text-[12px] text-pb-text">
                  <span className="w-[156px] shrink-0 truncate" title={`${s.name} (${s.symbol})`}>{s.name}</span>
                  <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#1B2227]">
                    <div
                      className={`h-full rounded-full ${down ? "bg-pb-down" : "bg-[#00D68F]"}`}
                      style={{ width: `${(Math.abs(s.percentChange) / max) * 100}%` }}
                    />
                  </div>
                  <span className={`w-[52px] shrink-0 text-right text-[11px] ${down ? "text-pb-down" : "text-pb-up"}`}>
                    {fmtPct(s.percentChange)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-[11px] text-pb-muted">
            Sector ETFs (SPDR Select Sector)
            {res?.asOf ? ` · as of ${new Date(res.asOf).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : ""}
            {res?.stale ? " (delayed)" : ""}
          </p>
        </>
      )}
    </section>
  );
}
