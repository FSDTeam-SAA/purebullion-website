import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/auth.types";

export type WatchTab = "all" | "with_signal" | "movers";

export interface WatchlistItem {
  ticker: string;
  companyName: string;
  price: string | null;
  numericPrice: number | null;
  dailyChange: string | null;
  percentChange: number | null;
  isPositive: boolean | null;
  sparkline: number[] | null;
  volume: string | null;
  momentum: string | null;
  marketCondition: string | null;
  signalSetup: string | null;
  activeSignalId: string | null;
}

export interface WatchlistStats {
  tickersTracked: number;
  withOpenSignals: number;
  upToday: number;
  downToday?: number;
  averageMove: string | null;
  limitInfo: string;
  dataAsOf?: string | null;
}

export interface WatchlistPage {
  watchlist: WatchlistItem[];
  paginationInfo: {
    currentPage: number;
    totalPages: number;
    totalData: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  stats: WatchlistStats;
}

export interface WatchlistSuggestion {
  symbol: string;
  name: string;
  change: string | null;
  isPositive: boolean | null;
  reason?: string;
  isAdded: boolean;
}

export interface UniverseResult {
  symbol: string;
  name: string;
  price: number | null;
  change: string | null;
  pct: number | null;
  isAdded?: boolean;
}

export const watchlistService = {
  async list(params: { tab: WatchTab; page: number; limit: number; search?: string }) {
    const res = await apiClient.get<ApiResponse<WatchlistPage>>("/watchlist", { params });
    return res.data.data;
  },

  async stats(): Promise<WatchlistStats & { tickersTrackedUniverseLabel?: string }> {
    const res = await apiClient.get<ApiResponse<WatchlistStats & { tickersTrackedUniverseLabel?: string }>>(
      "/watchlist/stats"
    );
    return res.data.data;
  },

  async suggestions() {
    const res = await apiClient.get<ApiResponse<WatchlistSuggestion[]>>("/watchlist/suggestions");
    return res.data.data;
  },

  async search(q: string) {
    const res = await apiClient.get<ApiResponse<UniverseResult[]>>("/watchlist/search", { params: { q } });
    return res.data.data;
  },

  async add(payload: { symbol: string; companyName?: string; notes?: string }) {
    const res = await apiClient.post<ApiResponse<unknown>>("/watchlist", payload);
    return res.data;
  },

  async remove(symbol: string) {
    const res = await apiClient.delete<ApiResponse<{ symbol: string }>>(`/watchlist/${encodeURIComponent(symbol)}`);
    return res.data;
  },

  /** Builds the PDF report from the user's full watchlist and downloads it. */
  async exportPdf() {
    const [list, stats] = await Promise.all([
      apiClient.get<ApiResponse<WatchlistPage>>("/watchlist", { params: { tab: "all", page: 1, limit: 1000 } }),
      apiClient.get<ApiResponse<WatchlistStats>>("/watchlist/stats"),
    ]);
    const { exportWatchlistPdf } = await import("@/lib/exportWatchlistPdf");
    await exportWatchlistPdf(list.data.data.watchlist, stats.data.data);
  },
};
