"use client";

import { StatTile } from "../../_components/shared";
import { PanelEmpty, PanelError } from "../../_components/shared/QueryState";
import { useDashboardOverview } from "@/hooks/useDashboard";
import { fmtNumber, fmtPct } from "@/lib/format";

export function IndexTiles() {
  const { data, isLoading, isError, error, refetch } = useDashboardOverview();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-[110px] animate-pulse rounded border border-pb-gold-dark bg-pb-head" />
        ))}
      </div>
    );
  }
  if (isError || !data) return <PanelError message={(error as Error)?.message} onRetry={() => refetch()} />;

  if (data.indices.length === 0) return <PanelEmpty>Index data is temporarily unavailable.</PanelEmpty>;

  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-5">
      {data.indices.map((t) => (
        <StatTile
          key={t.symbol}
          label={t.proxySymbol ? `${t.name} (${t.proxySymbol})` : t.name}
          value={fmtNumber(t.price)}
          change={t.percentChange == null ? "—" : fmtPct(t.percentChange)}
          trend={t.isPositive === false ? "down" : "up"}
          spark
          sparkData={t.sparkline}
          className="h-[110px]"
        />
      ))}
    </div>
  );
}
