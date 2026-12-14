"use client";

import Image from "next/image";
import { useState } from "react";
import GoldButton from "@/components/website/shared/GoldButton";
import { NewsArticleDialog } from "@/components/website/shared/NewsArticleDialog";
import PageContainer from "@/components/website/shared/PageContainer";
import SectionBadge from "@/components/website/shared/SectionBadge";
import {
  WebsiteEmpty,
  WebsiteError,
  WebsiteSkeleton,
} from "@/components/website/shared/WebsiteState";
import { useNewsList } from "@/hooks/useNews";
import type { NewsArticle } from "@/services/news.service";
import TextLink from "./TextLink";

const FEATURED_ARTWORK = "/images/website/home/news-featured.png";
const LIST_ARTWORKS = [
  "/images/website/home/news-1.png",
  "/images/website/home/news-2.png",
  "/images/website/home/news-3.png",
];

function NewsInsightsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading market news"
      className="flex flex-col gap-6 lg:flex-row lg:items-stretch"
    >
      <div className="flex flex-col overflow-hidden rounded-lg bg-[rgba(192,146,72,0.05)] lg:w-[541px] lg:shrink-0">
        <WebsiteSkeleton className="min-h-[240px] flex-1 rounded-none" />
        <div className="flex flex-col items-start gap-3 p-5 lg:min-h-[164px]">
          <WebsiteSkeleton className="h-7 w-4/5" />
          <WebsiteSkeleton className="h-5 w-full" />
          <WebsiteSkeleton className="h-5 w-2/3" />
          <WebsiteSkeleton className="mt-1 h-6 w-28" />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex flex-col overflow-hidden rounded-lg bg-[rgba(192,146,72,0.05)] sm:flex-row"
          >
            <WebsiteSkeleton className="h-[180px] shrink-0 rounded-none sm:h-auto sm:w-[200px]" />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-3 p-5">
              <WebsiteSkeleton className="h-7 w-4/5" />
              <WebsiteSkeleton className="h-5 w-full" />
              <WebsiteSkeleton className="h-5 w-3/4" />
              <WebsiteSkeleton className="mt-1 h-6 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NewsInsights() {
  const [selected, setSelected] = useState<NewsArticle | null>(null);
  const { data, isLoading, isError, error, refetch } = useNewsList({ page: 1, limit: 4 });

  const articles = data?.articles ?? [];
  const featured = articles[0];
  const rest = articles.slice(1, 4);

  return (
    <PageContainer as="section" className="flex flex-col gap-10 lg:gap-[60px]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col items-start justify-center gap-4 lg:w-[648px]">
          <SectionBadge>Market News &amp; Research</SectionBadge>
          <h2 className="text-[32px] font-semibold leading-[1.2] text-white sm:text-[40px] lg:text-[52px]">
            Market Insights That Keep You Informed
          </h2>
        </div>
        <div className="flex flex-col items-start justify-center gap-6 lg:w-[536px]">
          <p className="text-base leading-[1.5] text-pb-body sm:text-lg lg:text-xl">
            See how Pure Bullion helps members simplify market research, stay informed, and approach
            investment decisions with greater confidence.
          </p>
          <GoldButton href="/news" arrow>
            All Market News
          </GoldButton>
        </div>
      </div>

      {isLoading ? (
        <NewsInsightsSkeleton />
      ) : isError ? (
        <WebsiteError message={(error as Error | null)?.message} onRetry={() => refetch()} />
      ) : !featured ? (
        <WebsiteEmpty message="No market news articles are available right now." />
      ) : (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
          <article className="flex flex-col overflow-hidden rounded-lg bg-[rgba(192,146,72,0.05)] lg:w-[541px] lg:shrink-0">
            <div className="relative min-h-[240px] flex-1">
              <Image
                src={FEATURED_ARTWORK}
                alt={featured.title}
                fill
                sizes="(min-width: 1024px) 541px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col items-start gap-2 p-5 lg:min-h-[164px]">
              <h3 className="line-clamp-2 text-2xl font-semibold leading-[1.2] text-white">
                {featured.title}
              </h3>
              <p className="line-clamp-2 text-lg leading-[1.5] text-pb-body">
                {featured.summary}
              </p>
              {featured.url ? (
                <TextLink href={featured.url} external>
                  Read Article
                </TextLink>
              ) : (
                <TextLink onClick={() => setSelected(featured)}>Read Article</TextLink>
              )}
            </div>
          </article>

          <div className="flex min-w-0 flex-1 flex-col gap-6">
            {rest.map((n, idx) => (
              <article
                key={n._id}
                className="flex flex-col overflow-hidden rounded-lg bg-[rgba(192,146,72,0.05)] sm:flex-row"
              >
                <div className="relative h-[180px] shrink-0 sm:h-auto sm:w-[200px]">
                  <Image
                    src={LIST_ARTWORKS[idx % LIST_ARTWORKS.length]}
                    alt={n.title}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2 p-5">
                  <h3 className="line-clamp-2 text-2xl font-semibold leading-[1.2] text-white">
                    {n.title}
                  </h3>
                  <p className="line-clamp-2 text-lg leading-[1.5] text-pb-body">
                    {n.summary}
                  </p>
                  {n.url ? (
                    <TextLink href={n.url} external>
                      Read Article
                    </TextLink>
                  ) : (
                    <TextLink onClick={() => setSelected(n)}>Read Article</TextLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <NewsArticleDialog
        article={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </PageContainer>
  );
}
