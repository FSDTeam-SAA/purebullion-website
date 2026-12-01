"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PanelEmpty, PanelError, PanelLoading, StatusPill, TablePagination } from "../../_components/shared";
import type { ScanResult } from "@/services/stockScanner.service";
import { fmtPct, fmtPrice } from "@/lib/format";
import { buildPages, pageRange } from "@/lib/pagination";
import { cn } from "@/lib/utils";

const MOMENTUM_TONE: Record<string, "green" | "gray" | "red"> = { Strong: "green", Improving: "gray", Weak: "red" };
const SIGNAL_TONE: Record<string, "green" | "gold" | "gray"> = { "New Signal": "green", "Open Signal": "gold", Candidate: "green", Watch: "gray" };

const COLS = ["Ticker", "Company Name", "Price", "Change", "Momentum", "Liquidity", "Risk", "Setup", "Signal Setup"];
const LEFT = new Set(["Ticker", "Company Name", "Setup"]);

type Props = {
  result?: ScanResult;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  scanning?: boolean;
  universe?: number;
  page: number;
  onPageChange: (p: number) => void;
};

export function SignalsTable({ result, isLoading, error, onRetry, scanning, universe, page, onPageChange }: Props) {
  const router = useRouter();
  const rows = result?.stocks ?? [];
  const meta = result?.meta;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <section className="relative overflow-hidden rounded-[8px] border border-[#cbd5e1] bg-[#0b0e0f]">
      {scanning && <div className="absolute inset-x-0 top-0 z-10 h-[3px] animate-pulse bg-gold-gradient" />}
      <header className="flex items-center justify-between gap-3 border-b border-[#cbd5e1] px-4 py-4">
        <div className="flex items-center gap-4">
          <Image src="/icons/nav/signals.svg" alt="" width={24} height={24} />
          <h2 className="text-[24px] font-medium leading-[1.2] text-pb-text">Scan results</h2>
        </div>
        <span className="text-[12px] text-pb-gold underline underline-offset-2">{scanning ? "Scanning…" : `${meta?.total ?? 0} total`}</span>
      </header>

      <div className={cn("relative overflow-x-auto pb-scroll transition-opacity", scanning && !isLoading && "opacity-50")}>
        <table className="w-full min-w-[960px] table-fixed border-collapse">
          <thead>
            <tr className="bg-pb-head">
              {COLS.map((c) => (
                <th
                  key={c}
                  className={cn(
                    "h-[49px] px-5 text-[16px] font-medium text-pb-text",
                    LEFT.has(c) ? "text-left" : "text-center"
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={`${row.ticker}-${i}`}
                onClick={() => router.push(`/stock-scanner/${row.ticker}`)}
                className={cn("group h-12 cursor-pointer text-[16px] text-pb-muted transition-colors hover:bg-[#121719]", i % 2 === 0 && "bg-[#0d1112]")}
              >
                <td className="px-5 text-left">
                  <Link
                    href={`/stock-scanner/${row.ticker}`}
                    title={row.signalId ? `Published signal ${row.signalId}` : undefined}
                    className="block font-medium text-pb-text"
                  >
                    {row.ticker}
                  </Link>
                </td>
                <td className="truncate px-5 text-left">{row.companyName}</td>
                <td className="px-5 text-center text-pb-text">{fmtPrice(row.price)}</td>
                <td className={cn("px-5 text-center", (row.percentChange ?? 0) < 0 ? "text-pb-down" : "text-pb-up")}>{fmtPct(row.percentChange)}</td>
                <td className="px-5 text-center">
                  {row.momentum ? (
                    <StatusPill tone={MOMENTUM_TONE[row.momentum] ?? "gray"} className="px-2 py-1">{row.momentum}</StatusPill>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-5 text-center text-pb-text">{row.liquidity ?? "—"}</td>
                <td className="px-5 text-center text-pb-text">{row.risk ?? "—"}</td>
                <td className="truncate px-5 text-left text-pb-text">{row.setup ?? "—"}</td>
                <td className="px-5 text-center">
                  {row.signalSetup ? (
                    <StatusPill tone={SIGNAL_TONE[row.signalSetup] ?? "gray"} className="px-2 py-1">{row.signalSetup}</StatusPill>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isLoading && (
        <div className="flex flex-col gap-3 px-4 py-4">
          <p className="text-[14px] text-pb-gold">Scanning {universe ? `${universe} securities` : "the market"} — calculating momentum, liquidity and setups…</p>
          <PanelLoading rows={5} />
        </div>
      )}
      {error && <PanelError message={error.message} onRetry={onRetry} />}
      {!isLoading && !error && rows.length === 0 && <PanelEmpty>No stocks match these filters.</PanelEmpty>}

      <TablePagination
        page={page}
        pages={buildPages(page, totalPages)}
        onPageChange={(p) => onPageChange(Math.min(Math.max(1, p), totalPages))}
        {...pageRange(meta)}
        className="px-4 py-4"
      />
    </section>
  );
}
