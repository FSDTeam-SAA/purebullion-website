"use client";

import { useDashboardOverview } from "@/hooks/useDashboard";

/** Real signal counts + live market status (hidden until data is available). */
export function StatusLine() {
  const { data } = useDashboardOverview();
  const parts = [data?.summary, data?.marketStatus].filter(Boolean);
  if (parts.length === 0) return null;
  return <p className="text-[14px] text-pb-muted">{parts.join(" · ")}</p>;
}
