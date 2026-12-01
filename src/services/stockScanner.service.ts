import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/auth.types";
import type { PageMeta } from "@/lib/pagination";
import type { ChartData, NewsItem, Signal } from "./signals.service";

export interface ScannerStats {
  securitiesScanned: number;
  totalUniverseLabel: string;
  matches: number;
  newSinceOpen: number;
  lastRun: string; // ISO timestamp of this scan run
  dataAsOf?: string | null; // last trade time behind the prices
  totalSignalsFound: number;
}

export interface ScannerFilters {
  marketCondition?: string;
  priceBehavior?: string;
  liquidity?: string;
  momentum?: string;
  entryCondition?: string;
  maxStopDistance?: number;
  minRiskReward?: string;
}

export interface ScanQuery extends ScannerFilters {
  refresh?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export type ScanSignalSetup = "Open Signal" | "New Signal" | "Candidate" | "Watch";

export interface ScanStock {
  signalId: string | null;
  ticker: string;
  companyName: string;
  price: number | null;
  change: number | null;
  percentChange: number | null;
  volume: number | null;
  relativeVolume: number | null;
  momentum: string | null;
  liquidity: string | null;
  risk: string | null;
  setup: string | null;
  entryCondition?: string | null;
  stopDistancePct?: number | null;
  riskReward?: number | null;
  isNewToday?: boolean;
  priceBehavior: string | null;
  marketCondition: string | null;
  signalSetup: ScanSignalSetup | null;
  activeSignalId: string | null;
  entry: number | null;
  target: number | null;
  stopLoss: number | null;
}

export interface ScanResult {
  stocks: ScanStock[];
  paginationInfo: { currentPage: number; totalPages: number; totalData: number };
  lastRun?: string;
  dataAsOf?: string | null;
  meta?: PageMeta;
}

export interface ScannerPreset {
  _id: string;
  name: string;
  filters: ScannerFilters;
  createdAt?: string;
}

export interface ScoreItem {
  score: number | null;
  description: string;
}

export interface ScannerDetail {
  symbol: string;
  companyName: string;
  badge: string | null;
  sector: string | null;
  price: number | null;
  change: number | null;
  percentChange: number | null;
  timestamp: string | null;
  quoteAvailable?: boolean;
  chartLevels: { entry: number | null; target: number | null; stopLoss: number | null };
  chart: ChartData | null;
  conditionScores: {
    composite: number | null;
    compositeLabel: string;
    trend: ScoreItem;
    momentum: ScoreItem;
    relativeStrength: ScoreItem;
    volatility: ScoreItem;
    liquidity: ScoreItem;
    marketCondition: ScoreItem;
 } | null;
  scannerSetup?: {
    entry: number;
    target: number;
    stopLoss: number;
    riskReward: number;
    stopDistancePct: number;
    setup: string;
  } | null;
  keyData: {
    marketCap: string | null;
    volume: string | null;
    avgVolume?: string | null;
    dayRange?: string | null;
    fiftyTwoWeekRange?: string | null;
    peRatio?: string | null;
    eps?: string | null;
    dividendYield?: string | null;
    beta?: string | null;
    momentum: string | null;
    liquidity: string | null;
    risk: string | null;
    setup: string | null;
    sector: string | null;
  };
  activeSignal: Signal | null;
  signalHistory: {
    id: string;
    signal: "BUY" | "SELL";
    entry: number | null;
    lastExit: number | null;
    returnPct: number | null;
    outcome: string;
    closedDate: string | null;
  }[];
  relatedNews: NewsItem[];
  continueFromHere: { label: string; action: string; target: string }[];
}

export const stockScannerService = {
  async getStats(query: ScanQuery = {}) {
    const params: Record<string, string | number> = {};
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== "") params[k] = v as string | number;
    });
    const res = await apiClient.get<ApiResponse<ScannerStats>>("/stock-scanner/stats", { params });
    return res.data.data;
  },

  async run(query: ScanQuery): Promise<ScanResult> {
    const params: Record<string, string | number> = {};
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== "") params[k] = v as string | number;
    });
    const res = await apiClient.get<ApiResponse<ScanResult>>("/stock-scanner/run", { params });
    return { ...res.data.data, meta: res.data.meta as unknown as PageMeta | undefined };
  },

  async getDetail(symbol: string) {
    const res = await apiClient.get<ApiResponse<ScannerDetail>>(
      `/stock-scanner/stock/${encodeURIComponent(symbol)}`
    );
    return res.data.data;
  },

  async getPresets() {
    const res = await apiClient.get<ApiResponse<ScannerPreset[]>>("/stock-scanner/presets");
    return res.data.data;
  },

  async savePreset(payload: { name: string; filters: ScannerFilters }) {
    const res = await apiClient.post<ApiResponse<ScannerPreset>>("/stock-scanner/presets", payload);
    return res.data;
  },

  async deletePreset(id: string) {
    const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/stock-scanner/presets/${id}`);
    return res.data;
  },
};
