import type { DiscoCode } from "@/lib/discos";
import type { Verdict } from "@/lib/supply/types";
import type { Band } from "@/lib/types";

export type FeederSummary = {
  slug: string;
  name: string;
  disco: DiscoCode;
  band: Band;
  verdict: Verdict;
  sensorsOnline: number;
  outageMinutes7d: number;
  shortfall: number | null;
};

export function sortFeederSummaries(list: FeederSummary[]): FeederSummary[] {
  return [...list].sort((a, b) => {
    if (a.shortfall === null && b.shortfall !== null) return 1;
    if (a.shortfall !== null && b.shortfall === null) return -1;
    if (a.shortfall !== null && b.shortfall !== null && a.shortfall !== b.shortfall) {
      return b.shortfall - a.shortfall;
    }
    return a.name.localeCompare(b.name, "en");
  });
}
