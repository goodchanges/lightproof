import { NEIGHBOUR_WINDOW_MS } from "@/lib/constants";
import type { PowerState } from "@/lib/types";
import type { Outage } from "./types";

export type NeighbourReport = { state: PowerState; atMs: number };
export type ReportedOutage = Outage & { neighbourReports: number };

export function attachNeighbourCounts(
  outages: Outage[],
  reports: NeighbourReport[],
): ReportedOutage[] {
  return outages.map((outage) => {
    let neighbourReports = 0;
    for (const { state, atMs } of reports) {
      const edge = state === "off" ? outage.startMs : outage.endMs;
      if (edge !== null && Math.abs(atMs - edge) <= NEIGHBOUR_WINDOW_MS) {
        neighbourReports++;
      }
    }
    return { ...outage, neighbourReports };
  });
}
