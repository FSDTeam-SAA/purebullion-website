import type { WatchlistItem, WatchlistStats } from "@/services/watchlist.service";

const GOLD: [number, number, number] = [176, 137, 38];
const INK: [number, number, number] = [18, 24, 27];
const MUTED: [number, number, number] = [105, 115, 112];
const UP: [number, number, number] = [22, 130, 90];
const DOWN: [number, number, number] = [200, 55, 55];
const LINE: [number, number, number] = [214, 220, 218];
const ZEBRA: [number, number, number] = [246, 248, 247];

const COLUMNS = [
  { key: "ticker", label: "Ticker", width: 24, align: "left" },
  { key: "company", label: "Company", width: 92, align: "left" },
  { key: "price", label: "Price", width: 28, align: "right" },
  { key: "change", label: "Daily change", width: 32, align: "right" },
  { key: "volume", label: "Volume", width: 28, align: "right" },
  { key: "momentum", label: "Momentum", width: 30, align: "center" },
  { key: "signal", label: "Signal setup", width: 36, align: "center" },
] as const;

const etStamp = (d: Date) =>
  d.toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";

/** Builds a clean, printable A4 (landscape) PDF report of the watchlist and downloads it. */
export async function exportWatchlistPdf(items: WatchlistItem[], stats: WatchlistStats & { dataAsOf?: string | null }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const tableW = COLUMNS.reduce((s, c) => s + c.width, 0);
  const left = (pageW - tableW) / 2;
  const rowH = 9;
  const headH = 10;

  // ---- header band ----
  doc.setFillColor(...INK);
  doc.rect(0, 0, pageW, 26, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(224, 184, 76);
  doc.text("PureBullion", margin, 12);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 206, 204);
  doc.text("Watchlist report", margin, 19);
  doc.setFontSize(9);
  doc.text(`Generated ${etStamp(new Date())}`, pageW - margin, 12, { align: "right" });
  if (stats.dataAsOf) doc.text(`Prices as of ${etStamp(new Date(stats.dataAsOf))}`, pageW - margin, 19, { align: "right" });

  // ---- summary cards ----
  const cards = [
    { label: "Tickers tracked", value: String(stats.tickersTracked) },
    { label: "With open signals", value: String(stats.withOpenSignals) },
    { label: "Up today", value: `${stats.upToday} of ${stats.tickersTracked}` },
    { label: "Average move", value: stats.averageMove ?? "—" },
  ];
  const gap = 6;
  const cardW = (tableW - gap * 3) / 4;
  let y = 34;
  cards.forEach((c, i) => {
    const x = left + i * (cardW + gap);
    doc.setDrawColor(...LINE);
    doc.setFillColor(252, 252, 250);
    doc.roundedRect(x, y, cardW, 18, 2, 2, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(c.label, x + 4, y + 6.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...(c.label === "Average move" && c.value.startsWith("-") ? DOWN : INK));
    doc.text(c.value, x + 4, y + 14);
  });
  y += 26;

  const drawHeader = (yy: number) => {
    doc.setFillColor(...INK);
    doc.rect(left, yy, tableW, headH, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    let x = left;
    for (const c of COLUMNS) {
      const tx = c.align === "right" ? x + c.width - 3 : c.align === "center" ? x + c.width / 2 : x + 3;
      doc.text(c.label, tx, yy + 6.5, { align: c.align });
      x += c.width;
    }
    return yy + headH;
  };

  const fit = (text: string, width: number) => {
    let t = text;
    while (t.length > 3 && doc.getTextWidth(t) > width - 6) t = t.slice(0, -2);
    return t === text ? text : `${t.trimEnd()}…`;
  };

  y = drawHeader(y);

  if (items.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...MUTED);
    doc.text("Your watchlist is empty.", left + 3, y + 8);
  }

  items.forEach((r, i) => {
    if (y + rowH > pageH - 16) {
      doc.addPage();
      y = drawHeader(margin);
    }
    if (i % 2 === 1) {
      doc.setFillColor(...ZEBRA);
      doc.rect(left, y, tableW, rowH, "F");
    }
    const cells: Record<string, string> = {
      ticker: r.ticker,
      company: r.companyName,
      price: r.price ?? "—",
      change: r.dailyChange ?? "—",
      volume: r.volume ?? "—",
      momentum: r.momentum ?? "—",
      signal: r.signalSetup ?? "—",
    };
    let x = left;
    for (const c of COLUMNS) {
      doc.setFont("helvetica", c.key === "ticker" ? "bold" : "normal");
      doc.setFontSize(9.5);
      let color = INK;
      if (c.key === "change") color = r.isPositive === null ? MUTED : r.isPositive ? UP : DOWN;
      if (c.key === "momentum") color = r.momentum === "Strong" ? UP : r.momentum === "Weak" ? DOWN : MUTED;
      if (c.key === "signal" && (r.signalSetup === "New Signal" || r.signalSetup === "Open Signal")) color = GOLD;
      doc.setTextColor(...color);
      const text = c.key === "company" ? fit(cells[c.key], c.width) : cells[c.key];
      const tx = c.align === "right" ? x + c.width - 3 : c.align === "center" ? x + c.width / 2 : x + 3;
      doc.text(text, tx, y + 6, { align: c.align });
      x += c.width;
    }
    doc.setDrawColor(...LINE);
    doc.line(left, y + rowH, left + tableW, y + rowH);
    y += rowH;
  });

  // ---- footer on every page ----
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...LINE);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text("Market data provided by Twelve Data. For information only; not investment advice.", margin, pageH - 7);
    doc.text(`Page ${p} of ${pages}`, pageW - margin, pageH - 7, { align: "right" });
  }

  doc.save(`purebullion-watchlist-${new Date().toISOString().slice(0, 10)}.pdf`);
}
