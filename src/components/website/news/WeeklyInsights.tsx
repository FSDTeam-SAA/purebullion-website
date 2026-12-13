"use client";

import Image from "next/image";
import { useState } from "react";
import { NewsArticleDialog } from "@/components/website/shared/NewsArticleDialog";
import PageContainer from "@/components/website/shared/PageContainer";
import SectionHeading from "@/components/website/shared/SectionHeading";
import {
  WebsiteEmpty,
  WebsiteError,
  WebsiteSkeleton,
} from "@/components/website/shared/WebsiteState";
import { NEWS_TOPICS, NEWS_WEEKLY } from "@/data/website/news";
import { useNewsList } from "@/hooks/useNews";
import type { NewsArticle } from "@/services/news.service";

const ARTICLE_ARTWORKS = [
  "/images/website/news/article-key-takeaways.png",
  "/images/website/news/article-sp500.png",
  "/images/website/news/article-sentiment.png",
];

function WeeklyArticlesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading weekly articles"
      className="grid gap-6 md:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-lg border-[0.5px] border-pb-bronze/40 bg-[rgba(192,146,72,0.05)]"
        >
          <WebsiteSkeleton className="h-[251px] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <WebsiteSkeleton className="h-5 w-32" />
            <WebsiteSkeleton className="h-6 w-4/5" />
            <WebsiteSkeleton className="h-4 w-full" />
            <WebsiteSkeleton className="h-4 w-full" />
            <WebsiteSkeleton className="h-4 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function WeeklyInsights() {
  const { featured } = NEWS_WEEKLY;
  const [selected, setSelected] = useState<NewsArticle | null>(null);
  const { data, isLoading, isError, error, refetch } = useNewsList({ page: 1, limit: 3 });

  const articles = data?.articles ?? [];

  return (
    <PageContainer
      as="section"
      id="latest"
      className="flex flex-col items-center gap-10 lg:gap-[60px]"
    >
      <SectionHeading
        badge={NEWS_WEEKLY.badge}
        title={NEWS_WEEKLY.title}
        description={NEWS_WEEKLY.description}
        descriptionClassName="max-w-[1024px]"
        titleClassName="max-w-[1202px]"
      />

      <div className="flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-[rgba(192,146,72,0.05)] p-4 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="relative aspect-[636/492] w-full overflow-hidden rounded-lg lg:aspect-auto lg:h-[492px]">
            <Image
              src={featured.image}
              alt={featured.title}
              fill
              sizes="(min-width: 1024px) 636px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-2 p-0 sm:p-5">
              <h3 className="text-2xl font-semibold leading-[1.2] text-white sm:text-[32px]">
                {featured.title}
              </h3>
              <p className="text-base leading-[1.5] text-pb-body sm:text-lg">
                {featured.description}
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-x-[120px] sm:gap-y-6 lg:px-8 lg:py-5">
              {NEWS_TOPICS.map((topic) => (
                <div key={topic.title} className="flex flex-col gap-2">
                  <div className="size-10 overflow-hidden rounded-lg bg-[rgba(192,146,72,0.1)]">
                    <Image src={topic.icon} alt="" width={40} height={40} />
                  </div>
                  <h4 className="text-xl font-bold leading-[1.2] text-white">
                    {topic.title}
                  </h4>
                  <p className="text-sm leading-[1.2] text-pb-body">
                    {topic.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <WeeklyArticlesSkeleton />
        ) : isError ? (
          <WebsiteError message={(error as Error | null)?.message} onRetry={() => refetch()} />
        ) : articles.length === 0 ? (
          <WebsiteEmpty message="No market news articles are available right now." />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article, idx) => {
              const cardClass =
                "flex flex-col overflow-hidden rounded-lg border-[0.5px] border-pb-bronze bg-[rgba(192,146,72,0.05)] text-left transition hover:brightness-110";
              const body = (
                <>
                  <div className="relative h-[251px] w-full shrink-0">
                    <Image
                      src={ARTICLE_ARTWORKS[idx % ARTICLE_ARTWORKS.length]}
                      alt={article.title}
                      fill
                      sizes="(min-width: 768px) 408px, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-2 p-5 leading-[1.2]">
                    <div className="flex items-center gap-2 text-xs text-pb-bronze">
                      <span>{article.source || "Market News"}</span>
                      {article.timeAgo && (
                        <>
                          <span aria-hidden>•</span>
                          <span>{article.timeAgo}</span>
                        </>
                      )}
                    </div>
                    <h3 className="line-clamp-2 text-lg font-semibold text-white">
                      {article.title}
                    </h3>
                    <p className="line-clamp-5 text-sm leading-[1.4] text-pb-body">
                      {article.summary}
                    </p>
                  </div>
                </>
              );

              return article.url ? (
                <a
                  key={article._id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClass}
                >
                  {body}
                </a>
              ) : (
                <button
                  key={article._id}
                  type="button"
                  onClick={() => setSelected(article)}
                  className={cardClass}
                >
                  {body}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <NewsArticleDialog
        article={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </PageContainer>
  );
}
