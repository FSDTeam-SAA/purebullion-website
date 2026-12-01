export type AlertCategory = "signals" | "market" | "community" | "announcements";
export type AlertIcon = "chart" | "trend" | "message" | "bell";

export const tabs = [
  { key: "all", label: "All" },
  { key: "signals", label: "Signals" },
  { key: "market", label: "Market" },
  { key: "community", label: "Community" },
  { key: "announcements", label: "Announcements" },
] as const;
export type TabKey = (typeof tabs)[number]["key"];

export type ToggleSetting = { key: string; label: string; on: boolean; soon?: boolean };
