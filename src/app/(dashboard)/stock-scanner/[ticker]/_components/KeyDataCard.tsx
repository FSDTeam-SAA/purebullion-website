import { CardHeader } from "./CardHeader";
import type { ScannerDetail } from "@/services/stockScanner.service";

export function KeyDataCard({ d }: { d: ScannerDetail }) {
  const k = d.keyData;
  const KEY_DATA = [
    { label: "Market Cap", value: k.marketCap },
    { label: "Volume", value: k.volume },
    { label: "Avg Volume", value: k.avgVolume },
    { label: "Day Range", value: k.dayRange },
    { label: "52-Week Range", value: k.fiftyTwoWeekRange },
    { label: "P/E Ratio", value: k.peRatio },
    { label: "Dividend Yield", value: k.dividendYield },
    { label: "Beta", value: k.beta },
    { label: "Momentum", value: k.momentum },
    { label: "Liquidity", value: k.liquidity },
    { label: "Risk", value: k.risk },
    { label: "Setup", value: k.setup },
    { label: "Sector", value: k.sector },
  ];
  return (
    <section className="overflow-hidden rounded-[8px] bg-[#121719]">
      <CardHeader title="Key data" />
      <dl className="p-2">
        {KEY_DATA.map((x) => (
          <div key={x.label} className="flex min-h-[42px] items-center justify-between gap-4 px-4">
            <dt className="text-[18px] text-pb-muted">{x.label}</dt>
            <dd className="text-right text-[18px] font-bold text-pb-text">{x.value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
