import { PanelCard } from "../../../_components/shared";
import type { SignalDetail } from "@/services/signals.service";
import { timeAgo } from "@/lib/format";

export function LatestNews({ d }: { d: SignalDetail }) {
  const news = d.news ?? [];
  return (
    <PanelCard title="latest News" icon action={{ label: "View all →", href: "/news-research" }} bordered={false} className="rounded-[8px]">
      <div className="flex flex-col gap-4 p-4">
        {news.length === 0 && <p className="text-[14px] text-pb-muted">No recent news for this company.</p>}
        {news.map((n) => (
          <article key={n.id} className="rounded-[8px] bg-pb-surface">
            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="text-[16px] font-semibold leading-[1.2] text-pb-text">
                {n.url ? (
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="hover:text-pb-gold">
                    {n.title}
                  </a>
                ) : (
                  n.title
                )}
              </h3>
              <p className="text-[14px] font-medium text-pb-muted">
                {n.source} <span className="mx-1">•</span> {timeAgo(n.publishedAt)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </PanelCard>
  );
}
