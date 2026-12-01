"use client";

import { useMemo, useState } from "react";
import { Bar, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { useSignalChart } from "@/hooks/useSignals";
import type { ScannerDetail } from "@/services/stockScanner.service";
import { fmtCompact, fmtPct, fmtPrice } from "@/lib/format";
import { PanelEmpty, PanelLoading } from "../../../_components/shared";

const UP = "#20A978";
const DOWN = "#EF4444";
const MA20 = "#E0B84C";
const MA50 = "#5B8DEF";

const RANGES = ["1D", "5D", "1M", "6M", "1Y"] as const;
type Range = (typeof RANGES)[number];
/** Each range maps to real Twelve Data candles: bar size and number of bars. */
const RANGE_CONFIG: Record<Range, { interval: string; size: number }> = {
  "1D": { interval: "5min", size: 78 }, // one regular session
  "5D": { interval: "1h", size: 35 }, // five sessions
  "1M": { interval: "1day", size: 22 },
  "6M": { interval: "1day", size: 126 },
  "1Y": { interval: "1day", size: 252 }, // one trading year of daily candles
};

type Candle = {
  i: number;
  datetime: string;
  open: number;
  close: number;
  high: number;
  low: number;
  up: boolean;
  range: [number, number];
  vol: number;
  ma20: number | null;
  ma50: number | null;
};
type ShapeProps = { x?: number; y?: number; width?: number; height?: number; payload?: Candle };

/** Candlestick drawn as a custom recharts Bar shape: wick across [low, high], body across [open, close]. */
function CandleShape({ x = 0, y = 0, width = 0, height = 0, payload }: ShapeProps) {
  if (!payload) return null;
  const { open, close, high, low, up } = payload;
  const perUnit = height / (high - low || 1);
  const bodyTop = y + (high - Math.max(open, close)) * perUnit;
  const bodyH = Math.max(Math.abs(close - open) * perUnit, 1);
  const color = up ? UP : DOWN;
  const bodyW = Math.max(1.5, Math.min(width * 0.75, 9));
  const cx = x + width / 2;
  return (
    <g>
      <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
      <rect x={cx - bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} fill={color} />
    </g>
  );
}

function parseDate(s: string) {
  return new Date(s.includes(" ") ? s.replace(" ", "T") : `${s}T12:00:00`);
}

function tickLabel(datetime: string, range: Range) {
  const d = parseDate(datetime);
  if (isNaN(d.getTime())) return datetime;
  if (range === "1D") return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (range === "5D") return d.toLocaleDateString("en-US", { weekday: "short", hour: "numeric" });
  if (range === "1M") return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function fullLabel(datetime: string, range: Range) {
  const d = parseDate(datetime);
  if (isNaN(d.getTime())) return datetime;
  return range === "1D" || range === "5D"
    ? d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function sma(values: number[], n: number, i: number) {
  if (i + 1 < n) return null;
  let s = 0;
  for (let k = i - n + 1; k <= i; k++) s += values[k];
  return s / n;
}

function ChartTooltip({ active, payload, range }: { active?: boolean; payload?: { payload: Candle }[]; range: Range }) {
  if (!active || !payload?.length) return null;
  const c = payload[0].payload;
  const chg = c.open ? ((c.close - c.open) / c.open) * 100 : 0;
  const row = (label: string, value: string, color?: string) => (
    <div className="flex justify-between gap-6">
      <span className="text-pb-muted">{label}</span>
      <span className={color ?? "text-pb-text"}>{value}</span>
    </div>
  );
  return (
    <div className="min-w-[170px] rounded-[6px] border border-[#293033] bg-[#0b0e0f] p-3 text-[12px] shadow-lg">
      <p className="mb-2 font-semibold text-pb-text">{fullLabel(c.datetime, range)}</p>
      {row("Open", fmtPrice(c.open))}
      {row("High", fmtPrice(c.high))}
      {row("Low", fmtPrice(c.low))}
      {row("Close", fmtPrice(c.close), c.up ? "text-pb-up" : "text-pb-down")}
      {row("Change", `${chg >= 0 ? "+" : ""}${chg.toFixed(2)}%`, chg >= 0 ? "text-pb-up" : "text-pb-down")}
      {row("Volume", fmtCompact(c.vol))}
      {c.ma20 !== null && row("20-DMA", fmtPrice(c.ma20), "text-[#E0B84C]")}
      {c.ma50 !== null && row("50-DMA", fmtPrice(c.ma50), "text-[#5B8DEF]")}
    </div>
  );
}

export function PriceChartCard({ d }: { d: ScannerDetail }) {
  const [range, setRange] = useState<Range>("1Y"); // default: one year
  const cfg = RANGE_CONFIG[range];
  const { data: chart, isLoading } = useSignalChart(d.symbol, cfg.interval, cfg.size);
  const showMAs = range === "6M" || range === "1Y";

  const data = useMemo<Candle[]>(() => {
    const source = chart?.candles ?? (range === "1Y" ? d.chart?.candles : undefined) ?? [];
    const raw = [...source].sort((a, b) => a.datetime.localeCompare(b.datetime));
    const closes = raw.map((c) => c.close);
    return raw.map((c, i) => ({
      i,
      datetime: c.datetime,
      open: c.open,
      close: c.close,
      high: c.high,
      low: c.low,
      up: c.close >= c.open,
      range: [c.low, c.high] as [number, number],
      vol: c.volume,
      ma20: showMAs ? sma(closes, 20, i) : null,
      ma50: showMAs ? sma(closes, 50, i) : null,
    }));
  }, [chart, d.chart, range, showMAs]);

  const last = data.length ? data[data.length - 1] : undefined;
  const first = data.length ? data[0] : undefined;
  const { entry, target, stopLoss } = d.chartLevels;
  const hasSignal = !!d.activeSignal;
  // Draw a level only when it is near the traded range, so a stale level can't squash the candles.
  const near = (n: number | null): n is number =>
    typeof n === "number" && isFinite(n) && !!last && Math.abs(n - last.close) / last.close <= 0.3;
  const levels = [entry, target, stopLoss].filter(near);
  const lo = data.length ? Math.min(...data.map((c) => c.low), ...levels) : 0;
  const hi = data.length ? Math.max(...data.map((c) => c.high), ...levels) : 1;
  const pad = (hi - lo) * 0.06 || 1;
  const maxVol = data.length ? Math.max(...data.map((c) => c.vol)) : 1;
  const avgVol = data.length ? data.reduce((s, c) => s + c.vol, 0) / data.length : undefined;
  const periodChange = first && last && first.open ? ((last.close - first.open) / first.open) * 100 : null;

  const tickCount = Math.min(6, data.length);
  const ticks = Array.from({ length: tickCount }, (_, k) => data[Math.round((k * (data.length - 1)) / Math.max(1, tickCount - 1))]?.datetime);
  const fmtAxis = (v: number) => (v >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : v.toFixed(2));
  const prefix = hasSignal ? "Signal" : "Scanner";
  const up = (d.change ?? 0) >= 0;

  return (
    <section className="overflow-hidden rounded-[8px] bg-[#121719]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-[28px] font-semibold leading-[1.2] text-pb-text">{fmtPrice(d.price)}</span>
          <span className={cn("text-[14px] font-medium", up ? "text-pb-up" : "text-pb-down")}>
            {d.change === null ? "—" : `${up ? "+" : "−"}${Math.abs(d.change).toFixed(2)}`} ({fmtPct(d.percentChange)})
          </span>
          {d.timestamp && (
            <span className="text-[11px] text-pb-muted">
              Last trade{" "}
              {new Date(d.timestamp).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} ET
            </span>
          )}
        </div>
        <div role="tablist" aria-label="Chart range" className="flex rounded-[4px] bg-[#1b2227] p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              role="tab"
              aria-selected={r === range}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "w-11 rounded-[4px] py-2 text-[11px] font-medium leading-none text-pb-muted hover:text-pb-text",
                r === range && "bg-[#0b0e0f] font-bold text-pb-gold"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 pt-3 text-[11px] text-pb-muted">
        {periodChange !== null && (
          <span>
            {range} change{" "}
            <b className={periodChange >= 0 ? "text-pb-up" : "text-pb-down"}>
              {periodChange >= 0 ? "+" : ""}
              {periodChange.toFixed(2)}%
            </b>
          </span>
        )}
        {showMAs && (
          <>
            <span className="flex items-center gap-1.5"><i className="inline-block h-[2px] w-4" style={{ background: MA20 }} />20-day avg</span>
            <span className="flex items-center gap-1.5"><i className="inline-block h-[2px] w-4" style={{ background: MA50 }} />50-day avg</span>
          </>
        )}
        {levels.length > 0 && (
          <span>
            {prefix} levels: entry · target · stop
          </span>
        )}
      </div>

      <div className="mt-2 h-[380px] w-full bg-[#0d1112]">
        {isLoading && !data.length ? (
          <PanelLoading rows={5} />
        ) : !data.length ? (
          <PanelEmpty>No chart data available for this range.</PanelEmpty>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 16, right: 8, bottom: 4, left: 8 }} barCategoryGap={0}>
              <XAxis
                dataKey="datetime"
                ticks={ticks}
                tickFormatter={(v: string) => tickLabel(v, range)}
                tickLine={false}
                axisLine={{ stroke: "#1b2227" }}
                tick={{ fill: "#8d999d", fontSize: 11 }}
                interval={0}
                minTickGap={24}
              />
              <YAxis yAxisId="price" orientation="right" domain={[lo - pad, hi + pad]} tickFormatter={fmtAxis} tickLine={false} axisLine={false} width={58} tick={{ fill: "#8d999d", fontSize: 11 }} tickCount={7} />
              <YAxis yAxisId="vol" hide domain={[0, maxVol * 4.5]} />
              <Tooltip content={<ChartTooltip range={range} />} cursor={{ stroke: "#697370", strokeDasharray: "3 3" }} isAnimationActive={false} />
              <Bar yAxisId="vol" dataKey="vol" isAnimationActive={false}>
                {data.map((c) => (
                  <Cell key={c.i} fill={c.up ? UP : DOWN} fillOpacity={0.35} />
                ))}
              </Bar>
              {showMAs && <Line yAxisId="price" dataKey="ma50" stroke={MA50} strokeWidth={1.2} dot={false} isAnimationActive={false} connectNulls={false} />}
              {showMAs && <Line yAxisId="price" dataKey="ma20" stroke={MA20} strokeWidth={1.2} dot={false} isAnimationActive={false} connectNulls={false} />}
              {near(target) && (
                <ReferenceLine yAxisId="price" y={target} stroke={UP} strokeDasharray="4 4" strokeWidth={1} label={{ value: `${prefix} target ${fmtPrice(target)}`, position: "insideTopLeft", fill: UP, fontSize: 10 }} />
              )}
              {near(entry) && (
                <ReferenceLine yAxisId="price" y={entry} stroke="#C9B83F" strokeDasharray="4 4" strokeWidth={1} label={{ value: `${prefix} entry ${fmtPrice(entry)}`, position: "insideTopLeft", fill: "#C9B83F", fontSize: 10 }} />
              )}
              {near(stopLoss) && (
                <ReferenceLine yAxisId="price" y={stopLoss} stroke={DOWN} strokeDasharray="4 4" strokeWidth={1} label={{ value: `${prefix} stop ${fmtPrice(stopLoss)}`, position: "insideBottomLeft", fill: DOWN, fontSize: 10 }} />
              )}
              {last && (
                <ReferenceLine yAxisId="price" y={last.close} stroke="#697370" strokeDasharray="2 3" strokeWidth={1} />
              )}
              <Bar yAxisId="price" dataKey="range" shape={<CandleShape />} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="flex items-center justify-between px-5 pb-4 pt-2 text-[11px] font-semibold text-pb-muted">
        <span>Volume (bottom bars)</span>
        <span>{avgVol ? `Average volume ${fmtCompact(avgVol)}` : ""}</span>
      </div>
    </section>
  );
}
