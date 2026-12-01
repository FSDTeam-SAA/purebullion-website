import { CardHeader } from "./CardHeader";
import type { ScannerDetail } from "@/services/stockScanner.service";
import { timeAgo } from "@/lib/format";

function when(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const days = (Date.now() - d.getTime()) / 86400000;
  return days > 30 ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : timeAgo(iso);
}

export function RelatedNews({ d }: { d: ScannerDetail }) {
  const NEWS = d.relatedNews ?? [];
  return (
    <section className="overflow-hidden rounded-[8px] bg-[#121719]">
      <CardHeader title="Related news" action={{ label: "View all →", href: "/news-research" }} />
      <ul className="flex flex-col gap-4 p-4">
        {NEWS.length === 0 && <li className="text-[14px] text-pb-muted">No recent news for {d.symbol}.</li>}
        {NEWS.map((n) => {
          const body = (
            <>
              <p className="text-[16px] font-semibold leading-[1.2] text-pb-text">{n.title}</p>
              <p className="flex items-center gap-2 text-[14px] font-medium leading-[1.5] text-pb-muted">
                {n.source}
                <span aria-hidden>•</span>
                {when(n.publishedAt)}
              </p>
            </>
          );
          return (
            <li key={n.id} className="flex flex-col gap-2">
              {n.url ? (
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="flex flex-col gap-2 hover:opacity-80">
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
