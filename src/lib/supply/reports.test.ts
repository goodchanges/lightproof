import { expect, test } from "vitest";
import { MINUTE_MS } from "@/lib/constants";
import type { Outage } from "./types";
import { attachNeighbourCounts } from "./reports";

const startMs = Date.parse("2026-12-14T20:04:00Z");
const endMs = startMs + 60 * MINUTE_MS;
const outage: Outage = {
  startMs, endMs, startUncertain: false, endUncertain: false, durationMinutes: 60,
};

test("off report 10 min after start counts", () => {
  const reports = [{ state: "off" as const, atMs: startMs + 10 * MINUTE_MS }];
  expect(attachNeighbourCounts([outage], reports)).toEqual([{ ...outage, neighbourReports: 1 }]);
});

test("off report 16 min after start does not count", () => {
  const [result] = attachNeighbourCounts([outage], [
    { state: "off", atMs: startMs + 16 * MINUTE_MS },
  ]);
  expect(result.neighbourReports).toBe(0);
});

test("on report 5 min before end counts", () => {
  const [result] = attachNeighbourCounts([outage], [
    { state: "on", atMs: endMs - 5 * MINUTE_MS },
  ]);
  expect(result.neighbourReports).toBe(1);
});

test("ongoing outage only counts start reports", () => {
  const ongoing = { ...outage, endMs: null };
  const [result] = attachNeighbourCounts([ongoing], [
    { state: "off", atMs: startMs },
    { state: "on", atMs: startMs },
    { state: "on", atMs: endMs },
  ]);
  expect(result).toEqual({ ...ongoing, neighbourReports: 1 });
});

test("an on report near the start does not count", () => {
  const [result] = attachNeighbourCounts([outage], [
    { state: "on", atMs: startMs + MINUTE_MS },
  ]);
  expect(result.neighbourReports).toBe(0);
});

test("a report exactly 15 min away counts", () => {
  const window = 15 * MINUTE_MS;
  const [result] = attachNeighbourCounts([outage], [
    { state: "off", atMs: startMs - window },
    { state: "off", atMs: startMs + window },
    { state: "on", atMs: endMs - window },
    { state: "on", atMs: endMs + window },
    { state: "off", atMs: startMs - window - 1 },
    { state: "on", atMs: endMs + window + 1 },
  ]);
  expect(result.neighbourReports).toBe(4);
  expect(outage).not.toHaveProperty("neighbourReports");
});
