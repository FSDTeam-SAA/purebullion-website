import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/auth.types";

export type Side = "BUY" | "SELL";

export interface DashboardIndex {
  name: string;
  symbol: string;
  proxySymbol?: string | null;
  label?: string;
  price: number | null;
  change: number | null;
  percentChange: number | null;
  sparkline: number[];
  isPositive: boolean | null;
}

export interface DashboardOverview {
  greeting: string;
  summary: string | null;
  marketStatus: string | null;
  indices: DashboardIndex[];
  marketCondition: { badge: string; title: string; description: string; conditionScore: number } | null;
  dailyBriefing: {
    updatedAt: string;
    headline: string;
    body: string;
    breadth: string | null;
    sectorLeader: string | null;
    laggard: string | null;
    fullBriefingUrl?: string;
  } | null;
  approachingEntry: {
    symbol: string;
    companyName: string | null;
    type: Side;
    subtext: string;
    triggerPrice: number;
    distancePct: string | null;
  }[];
  openSignals: {
    signalId: string;
    symbol: string;
    type: Side;
    companyName: string | null;
    entry: number;
    stopLoss: number;
    last: number | null;
    returnPct: number | null;
    fromEntry: string | null;
    progress: number | null;
    openedAt: string | null;
  }[];
  newSignals: {
    signalId: string;
    symbol: string;
    type: Side;
    companyName: string | null;
    entry: number;
    target: number;
    stopLoss: number;
    last: number | null;
    riskReward: string | null;
    actionUrl: string;
  }[];
  watchlistMovement: {
    symbol: string;
    companyName: string | null;
    price: number | null;
    change: string | null;
    isPositive: boolean | null;
    volume: string | null;
    signalBadge: string;
    sparkline: number[];
  }[];
  recentlyClosed: {
    symbol: string;
    companyName: string | null;
    type: Side;
    subtext: string;
    held: string | null;
    result: string | null;
    isPositive: boolean | null;
  }[];
}

export const dashboardService = {
  async getOverview(): Promise<DashboardOverview> {
    let tz: string | undefined;
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      tz = undefined;
    }
    const res = await apiClient.get<ApiResponse<DashboardOverview>>("/dashboard/overview", { params: tz ? { tz } : undefined });
    return res.data.data;
  },
};
