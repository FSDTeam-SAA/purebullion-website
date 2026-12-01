"use client";

import { useDashboardOverview } from "@/hooks/useDashboard";
import { cn } from "@/lib/utils";

export function ConditionsBanner() {
  const { data, isLoading } = useDashboardOverview();
  const c = data?.marketCondition;
  if (isLoading) return <div className="h-[88px] animate-pulse rounded-[2px] border border-pb-gold-dark bg-pb-head" />;
  if (!c) {
    return (
      <section className="rounded-[2px] border border-pb-gold-dark bg-[linear-gradient(135deg,#1f150d_0%,#18120a_100%)] px-4 py-4">
        <p className="text-[14px] text-pb-muted">Market condition is unavailable right now. Live market data could not be loaded.</p>
      </section>
    );
  }
  const tone = c.badge === "Risk-On" ? "up" : c.badge === "Risk-Off" ? "down" : "neutral";
  return (
    <section className="flex items-center justify-between gap-6 rounded-[2px] border border-pb-gold-dark bg-[linear-gradient(135deg,#1f150d_0%,#18120a_100%)] px-4 py-4">
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "mt-3 inline-flex items-center gap-2 rounded-[4px] border px-2 py-1 text-[12px] leading-none",
            tone === "up" && "border-pb-up bg-[rgba(0,122,85,0.2)] text-pb-up",
            tone === "down" && "border-pb-down bg-[rgba(239,68,68,0.2)] text-pb-down",
            tone === "neutral" && "border-pb-gold-dark bg-[rgba(164,130,38,0.2)] text-pb-gold"
          )}
        >
          <span className={cn("size-2 rounded-full", tone === "up" ? "bg-pb-up" : tone === "down" ? "bg-pb-down" : "bg-pb-gold")} />
          {c.badge}
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-[24px] font-normal leading-[1.2] text-pb-text">{c.title}</h2>
          <p className="text-[12px] leading-[1.5] text-pb-muted">{c.description}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-[12px] text-pb-muted">Condition score</span>
        <span className="gold-gradient-text text-[24px] font-semibold leading-none">{c.conditionScore ?? "—"}</span>
      </div>
    </section>
  );
}
