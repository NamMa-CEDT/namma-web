import { copy } from "../copy";
import { stationTier, tierInfo, TIER_ORDER } from "./tiers";

it("treats a station without a risk row as unknown, not normal", () => {
  expect(stationTier({ risk: null })).toBe("unknown");
});

it("marks a station with no tier and an old reading as stale", () => {
  const at = (hoursAgo: number) => ({
    ts: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    level_msl: 1,
    diff_wl_bank: 0.2,
    situation_level: 5,
    discharge: null,
  });
  expect(stationTier({ risk: null, latest: at(7) })).toBe("stale");
  expect(stationTier({ risk: null, latest: at(1) })).toBe("unknown");
});

it("orders tiers by severity", () => {
  expect(TIER_ORDER.map((t) => tierInfo(t).rank)).toEqual([3, 2, 1, 0, -1, -1]);
});

it("never calls anything safe (CLAUDE.md §2 rule 3)", () => {
  const all = JSON.stringify(copy);
  expect(all).not.toContain("ปลอดภัย");
});
