import type { SignalDetail } from "@/services/signals.service";
import { closeReasonLabel, fmtDateTimeET, fmtPct, fmtPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The signal's own numbers: what was published and how it is doing. */
export function TradeLevels({ d }: { d: SignalDetail }) {
  const closed = d.status === "CLOSED";
  const ret = d.returnPct;
  const statusLabel = closed ? closeReasonLabel(d.closeReason) : d.status === "NEW" ? "New · active" : "Open · active";
  const cells: { label: string; value: string; tone?: string; hint: string }[] = [
    { label: "Entry reference", value: fmtPrice(d.entry), hint: "Price when the signal was published" },
    { label: "Target", value: fmtPrice(d.target), tone: "text-pb-up", hint: "The signal closes in profit here" },
    { label: "Stop loss", value: fmtPrice(d.stopLoss), tone: "text-pb-down", hint: "The signal closes at a loss here" },
    { label: "Risk / reward", value: d.riskReward ?? "—", hint: "Potential gain for each 1 of risk" },
    {
      label: closed ? "Return at exit" : "Return since entry",
      value: fmtPct(ret),
      tone: typeof ret !== "number" ? "" : ret >= 0 ? "text-pb-up" : "text-pb-down",
      hint: closed ? `Exit price ${fmtPrice(d.lastExit)}` : "Live price vs the entry reference",
    },
    { label: "Status", value: statusLabel, tone: "text-pb-gold", hint: closed ? `Closed ${fmtDateTimeET(d.closedAt)}` : `Published ${fmtDateTimeET(d.openedAt)}` },
  ];
  return (
    <div className="grid grid-cols-2 gap-6 rounded-[8px] border border-pb-line bg-pb-surface px-6 py-5 md:grid-cols-3 xl:grid-cols-6">
      {cells.map((c) => (
        <div key={c.label} className="flex flex-col gap-1" title={c.hint}>
          <span className="text-[12px] uppercase tracking-wide text-pb-muted">{c.label}</span>
          <span className={cn("text-[20px] font-semibold", c.tone || "text-pb-text")}>{c.value}</span>
          <span className="truncate text-[11px] text-pb-muted">{c.hint}</span>
        </div>
      ))}
    </div>
  );
}
