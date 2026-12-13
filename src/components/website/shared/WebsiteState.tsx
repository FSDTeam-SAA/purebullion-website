"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Theme-matched skeleton primitive for the dark-gold public website. */
export function WebsiteSkeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Skeleton
      className={cn("bg-[rgba(192,146,72,0.16)]", className)}
      {...props}
    />
  );
}

/** Centered error notice with retry button matching the website theme. */
export function WebsiteError({
  message,
  onRetry,
  className,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-pb-bronze/30 bg-[rgba(192,146,72,0.06)] px-6 py-12 text-center backdrop-blur-[6px]",
        className,
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-[rgba(192,146,72,0.12)] text-pb-gold">
        <AlertCircle className="size-5" />
      </div>
      <p className="max-w-md text-base leading-[1.5] text-pb-body">
        {message || "Unable to load this section right now. Please try again."}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-pb-bronze/50 bg-[rgba(192,146,72,0.12)] px-4 py-2 text-sm font-medium text-pb-gold transition hover:bg-[rgba(192,146,72,0.2)]"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      )}
    </div>
  );
}

/** Centered empty state matching the website theme. */
export function WebsiteEmpty({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center text-base text-pb-body",
        className,
      )}
    >
      {message}
    </div>
  );
}

/** Three-card pricing skeleton matching both Home PricingSection and PricingHero. */
export function PricingPlansSkeleton({ heroLayout = false }: { heroLayout?: boolean }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading pricing plans"
      className={cn(
        heroLayout
          ? "flex w-full flex-col items-stretch gap-6 lg:flex-row lg:items-center"
          : "grid w-full items-center gap-6 md:grid-cols-3",
      )}
    >
      {[false, true, false].map((featured, idx) => (
        <div
          key={idx}
          className={cn(
            "flex flex-col justify-between gap-8 rounded-xl border p-6 backdrop-blur-[6px] sm:p-10",
            heroLayout && "flex-1 lg:min-w-px",
            featured
              ? cn(
                  "border-[rgba(255,195,0,0.35)] bg-[rgba(192,146,72,0.12)]",
                  heroLayout ? "lg:h-[600px]" : "md:h-[600px]",
                )
              : cn(
                  "border-white/20 bg-white/[0.06]",
                  heroLayout ? "lg:h-[520px]" : "md:h-[520px]",
                ),
          )}
        >
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <WebsiteSkeleton className="h-7 w-36" />
                <WebsiteSkeleton className="h-5 w-full" />
                <WebsiteSkeleton className="h-5 w-3/4" />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <WebsiteSkeleton className="h-12 w-24" />
                <WebsiteSkeleton className="h-7 w-20" />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {Array.from({ length: featured ? 5 : 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <WebsiteSkeleton className="size-5 shrink-0 rounded-full" />
                  <WebsiteSkeleton className="h-5 flex-1" />
                </div>
              ))}
            </div>
          </div>
          <WebsiteSkeleton
            className={cn(
              "h-[52px] w-full rounded-lg",
              featured ? "bg-[rgba(231,192,66,0.28)]" : "bg-white/15",
            )}
          />
        </div>
      ))}
    </div>
  );
}
