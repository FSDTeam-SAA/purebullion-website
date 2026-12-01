import type { ChartInterval } from "@/services/marketData.service";

export const indexTabs = ["S&P 500", "Nasdaq", "Dow Jones", "Russell 2000", "VIX"] as const;
export const rangeTabs = ["1D", "1W", "1M", "3M", "1Y", "5Y", "All"] as const;
export type IndexName = (typeof indexTabs)[number];
export type RangeName = (typeof rangeTabs)[number];

/** Index tab -> candidate symbols (real index first, then tracking-ETF proxy). */
export const indexSymbols: Record<IndexName, string[]> = {
  "S&P 500": ["SPX", "SPY"],
  Nasdaq: ["IXIC", "QQQ"],
  "Dow Jones": ["DJI", "DIA"],
  "Russell 2000": ["RUT", "IWM"],
  VIX: ["VIX", "VXX"],
};

/** Chart range -> Twelve Data interval / number of bars. */
export const rangeConfig: Record<RangeName, { interval: ChartInterval; outputsize: number }> = {
  "1D": { interval: "5min", outputsize: 78 },
  "1W": { interval: "1h", outputsize: 35 },
  "1M": { interval: "1day", outputsize: 22 },
  "3M": { interval: "1day", outputsize: 66 },
  "1Y": { interval: "1week", outputsize: 52 },
  "5Y": { interval: "1month", outputsize: 60 },
  All: { interval: "1month", outputsize: 240 },
};

/**
 * Local logo files that ship with the dashboard. The Figma export named these files by
 * position, not by company, so the real company shown in each image is mapped explicitly.
 * Any ticker not listed falls back to an initial.
 */
const LOGO_FILES: Record<string, string> = {
  NVDA: "pltr", // file contains the NVIDIA logo
  TSLA: "nvda", // file contains the Tesla logo
  AMD: "tsla", // file contains the AMD logo
  AVGO: "amd", // file contains the Broadcom logo
  INTC: "avgo", // file contains the Intel logo
  AAPL: "dis", // file contains the Apple logo
  DIS: "f", // file contains the Disney logo
  MRNA: "intc", // file contains the Moderna logo
  PYPL: "mrna", // file contains the PayPal logo
  META: "pypl", // file contains the Facebook/Meta logo
};
export const logoFor = (symbol: string) => {
  const file = LOGO_FILES[symbol.toUpperCase()];
  return file ? `/images/market-data/${file}.png` : null;
};
