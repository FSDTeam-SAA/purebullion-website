"use client";

import { StatTile } from "../../_components/shared";
import { PanelEmpty, PanelError } from "../../_components/shared/QueryState";
import { fmtNumber, fmtPct } from "@/lib/format";
import { useChart, useIndices } from "@/hooks/useMarketData";
import type { MarketIndex } from "@/services/marketData.service";

export function IndexTiles() {
  const { data, isLoading, isError, refetch } = useIndices();

  if (isError) return <PanelError onRetry={() => refetch()} />;
  if (!isLoading && (!data || data.length === 0))
    return <PanelEmpty>Index data is temporarily unavailable.</PanelEmpty>;

  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 2xl:grid-cols-6">
      {isLoading || !data
        ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[100px] animate-pulse rounded bg-pb-head" />)
        : data.map((t) => {
            return <IndexTile key={t.symbol} t={t} />;
          })}
    </div>
  );
}

/** One tile; its sparkline is the real recent intraday close series from Twelve Data. */
function IndexTile({ t }: { t: MarketIndex }) {
  const pct = t.percentChange ?? 0;
  const chart = useChart(t.symbol, "30min", 30);
  const sparkData = [...(chart.data?.candles ?? [])]
    .sort((a, b) => a.datetime.localeCompare(b.datetime))
    .map((c) => c.close);
  return (
    <StatTile
      label={t.label}
      value={t.price != null ? fmtNumber(t.price) : "—"}
      change={t.percentChange != null ? fmtPct(pct) : "—"}
      trend={pct >= 0 ? "up" : "down"}
      spark
      sparkData={sparkData}
      className="h-[100px]"
    />
  );
}
