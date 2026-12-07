import type { RiskTier, StationSummary } from "../api/types";
import { copy } from "../copy";

export type TierKey = RiskTier | "unknown" | "stale";

export interface TierInfo {
  key: TierKey;
  label: string;
  description: string;
  rank: number;
}

// Colours and shapes live in CSS (nm-badge--{tier}, nm-shape--{tier}, nm-pin--{tier}), from the
// NamMa design system tokens. A tier always shows its word and its shape, never colour alone.
const RANK: Record<TierKey, number> = { stale: -1, unknown: -1, normal: 0, watch: 1, warning: 2, danger: 3 };

export const TIER_ORDER: TierKey[] = ["danger", "warning", "watch", "normal", "stale", "unknown"];

export function tierInfo(key: TierKey): TierInfo {
  return { key, ...copy.tier[key], rank: RANK[key] };
}

// The backend's limit (agent/risk.py FRESH_HOURS): past it a station gets no risk tier.
const STALE_TIER_MS = 6 * 60 * 60_000;

/** A station with no tier is "stale" when its reading is old, else "unknown". Never "normal": no data, no safety. */
export function stationTier(s: Pick<StationSummary, "risk"> & Partial<Pick<StationSummary, "latest">>): TierKey {
  if (s.risk) return s.risk.tier;
  const ts = s.latest?.ts;
  return ts && Date.now() - new Date(ts).getTime() > STALE_TIER_MS ? "stale" : "unknown";
}

/**
 * Why a station has its tier, in words (DS: show the reason next to any watch or warning badge).
 * Only restates the rule (CLAUDE.md §8) with numbers the risk job computed; never invents one.
 */
export function tierReason(tier: TierKey, hoursToBank: number | null | undefined, upstreamOver = false): string | null {
  switch (tier) {
    case "danger":
      return "ระดับน้ำสูงกว่าตลิ่งแล้ว";
    case "warning":
      if (hoursToBank != null && hoursToBank >= 0 && hoursToBank < 6)
        return `ถึงตลิ่งในราว ${Math.max(1, Math.round(hoursToBank))} ชม.`;
      return upstreamOver ? "ต้นน้ำล้นตลิ่ง" : "อาจถึงตลิ่งภายใน 6 ชม.";
    case "watch":
      return "น้ำกำลังขึ้น ห่างตลิ่งไม่ถึง 0.5 ม.";
    default:
      return null;
  }
}
