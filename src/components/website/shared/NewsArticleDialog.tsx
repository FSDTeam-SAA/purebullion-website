"use client";

import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { NewsArticle } from "@/services/news.service";

export function NewsArticleDialog({
  article,
  onOpenChange,
}: {
  article: NewsArticle | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={!!article} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto border-pb-bronze/40 bg-[#0d1012] text-white sm:max-w-2xl">
        {article && (
          <>
            <DialogHeader className="gap-2 pr-6 text-left">
              <div className="flex flex-wrap items-center gap-2 text-xs text-pb-bronze">
                <span>{article.source || "Market News"}</span>
                {article.timeAgo && (
                  <>
                    <span aria-hidden>•</span>
                    <span>{article.timeAgo}</span>
                  </>
                )}
              </div>
              <DialogTitle className="text-xl font-semibold leading-[1.3] text-white sm:text-2xl">
                {article.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Full market news article details
              </DialogDescription>
            </DialogHeader>

            {article.relatedSymbols?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {article.relatedSymbols.map((sym) => (
                  <span
                    key={sym}
                    className="rounded-md border border-pb-bronze/30 bg-[rgba(192,146,72,0.1)] px-2.5 py-0.5 text-xs font-semibold text-pb-gold"
                  >
                    {sym}
                  </span>
                ))}
              </div>
            )}

            <p className="whitespace-pre-line text-base leading-[1.6] text-pb-body">
              {article.content || article.summary}
            </p>

            {article.url && (
              <div className="pt-2">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-pb-gold hover:underline"
                >
                  Read full source article
                  <ExternalLink className="size-4" />
                </a>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
