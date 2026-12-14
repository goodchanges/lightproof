import { expect, test } from "vitest";
import { sortFeederSummaries, type FeederSummary } from "./summary";

function feeder(name: string, shortfall: number | null): FeederSummary {
  return {
    slug: name.toLowerCase(), name, disco: "OTHER", band: "A",
    verdict: {
      kind: shortfall === null ? "insufficient" : shortfall > 0 ? "broken" : "kept",
      averageHours: shortfall === null ? null : 20 - shortfall,
      sufficientDays: shortfall === null ? 0 : 7,
      bandMinimum: 20,
    },
    shortfall, sensorsOnline: 0, outageMinutes7d: 0,
  };
}

test("sort puts biggest shortfall first and insufficient last", () => {
  const input = [feeder("East", 2), feeder("West", 8), feeder("Central", null)];
  expect(sortFeederSummaries(input).map((row) => row.shortfall)).toEqual([8, 2, null]);
});

test("ties and insufficient feeders sort by name, after all measured verdicts for the latter", () => {
  const input = [
    feeder("West", null), feeder("North", 2), feeder("Central", -1),
    feeder("East", 2), feeder("South", 0), feeder("Annex", null),
  ];
  expect(sortFeederSummaries(input).map((row) => row.name)).toEqual([
    "East", "North", "South", "Central", "Annex", "West",
  ]);
});
