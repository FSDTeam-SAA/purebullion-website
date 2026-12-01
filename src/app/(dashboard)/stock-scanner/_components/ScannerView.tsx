"use client";

import { useEffect, useRef, useState } from "react";
import { SummaryTile } from "../../_components/shared";
import { useScanResults, useScannerStats } from "@/hooks/useStockScanner";
import { defaultFilterState, toApiFilters, type FilterState } from "./data";
import { ResultsHeader } from "./ResultsHeader";
import { FiltersPanel } from "./FiltersPanel";
import { SignalsTable } from "./SignalsTable";

const PAGE_SIZE = 20;

function fmtEt(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return `${d.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour12: false })} ET`;
}

export function ScannerView() {
  const [draft, setDraft] = useState<FilterState>(defaultFilterState);
  const [applied, setApplied] = useState<FilterState>(defaultFilterState);
  const [page, setPage] = useState(1);

  const [runId, setRunId] = useState(0);
  const [hold, setHold] = useState(false); // keep the "scanning" state visible long enough to notice
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (holdTimer.current) clearTimeout(holdTimer.current); }, []);

  const statsQ = useScannerStats(toApiFilters(applied), runId);
  const stats = statsQ.data;
  const scan = useScanResults({ ...toApiFilters(applied), sort: "Momentum", page, limit: PAGE_SIZE }, runId);
  const scanning = scan.isFetching || statsQ.isFetching || hold;

  // Run scan / Apply filter: new filters + fresh live prices.
  const apply = () => {
    setApplied(draft);
    setPage(1);
    setRunId((n) => n + 1);
    setHold(true);
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setHold(false), 900);
  };

  const summary = [
    { label: "Securities scanned", value: stats ? stats.securitiesScanned.toLocaleString("en-US") : "—" },
    { label: "Matches", value: stats ? String(stats.matches) : "—" },
    { label: "New since open", value: stats ? String(stats.newSinceOpen) : "—" },
    { label: "Last run", value: fmtEt(stats?.lastRun) },
  ];

  return (
    <div className="flex flex-col gap-6 px-6 pb-6 pt-6">
      <div className="flex flex-col gap-2">
        <div className={`grid grid-cols-2 gap-6 transition-opacity xl:grid-cols-4 ${scanning ? "animate-pulse opacity-60" : ""}`}>
          {summary.map((s) => (
            <SummaryTile key={s.label} {...s} />
          ))}
        </div>
        {stats?.dataAsOf && (
          <p className="text-[12px] text-pb-muted">
            Live prices as of{" "}
            {new Date(stats.dataAsOf).toLocaleString("en-US", {
              timeZone: "America/New_York",
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}{" "}
            ET · Indicators calculated from daily price history
          </p>
        )}
      </div>

      <section className="rounded-[8px] border border-pb-line bg-[#0b0e0f] p-[17px]">
        <ResultsHeader
          onRun={apply}
          running={scanning}
        />
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[314px_minmax(0,1fr)]">
          <FiltersPanel value={draft} onChange={setDraft} onApply={apply} />
          <SignalsTable
            result={scan.data}
            isLoading={scan.isLoading}
            scanning={scanning}
            universe={stats?.securitiesScanned}
            error={scan.isError ? (scan.error as Error) : null}
            onRetry={() => scan.refetch()}
            page={page}
            onPageChange={setPage}
          />
        </div>
      </section>
    </div>
  );
}
