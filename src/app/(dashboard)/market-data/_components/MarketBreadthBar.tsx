"use client";

import { PanelEmpty, PanelError, PanelLoading } from "../../_components/shared/QueryState";
import { useBreadth } from "@/hooks/useMarketData";

export function MarketBreadthBar() {
  const { data: res, isLoading, isError, refetch } = useBreadth();
  const b = res?.data;
  const total = b ? b.advancing + b.declining + b.unchanged : 0;
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  const items = b
    ? [
        { label: "Advancing", value: b.advancing, dot: "bg-pb-up" },
        { label: "Unchanged", value: b.unchanged, dot: "bg-[#6b7479]" },
        { label: "Declining", value: b.declining, dot: "bg-pb-down" },
      ]
    : [];

  return (
    <section className="flex flex-col gap-3 rounded-[12px] border border-white/10 bg-[#101010] p-3">
      <h2 className="text-[14px] font-medium text-pb-text">Market Breadth</h2>
      {isLoading ? (
        <PanelLoading rows={2} />
      ) : isError ? (
        <PanelError onRetry={() => refetch()} />
      ) : !b || total === 0 ? (
        <PanelEmpty>Breadth data is temporarily unavailable.</PanelEmpty>
      ) : (
        <>
          <div className="flex h-2 w-full overflow-hidden rounded-full">
            <div className="bg-pb-up" style={{ width: `${pct(b.advancing)}%` }} />
            <div className="bg-[#6b7479]" style={{ width: `${pct(b.unchanged)}%` }} />
            <div className="bg-pb-down" style={{ width: `${pct(b.declining)}%` }} />
          </div>
          <div className="flex items-start justify-between">
            {items.map((i) => (
              <div key={i.label} className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-[12px] text-pb-muted">
                  <span className={`size-2 rounded-full ${i.dot}`} />
                  {i.label}
                </div>
                <span className="pl-4 text-[12px] font-semibold text-pb-text">{i.value}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-pb-muted">
            Based on {b.universe}
            {res?.asOf ? ` · as of ${new Date(res.asOf).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : ""}
            {res?.stale ? " (delayed)" : ""}
          </p>
        </>
      )}
    </section>
  );
}
