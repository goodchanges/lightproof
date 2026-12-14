import "server-only";
import { expect, test, vi } from "vitest";
import type { EngineReading } from "@/lib/supply/types";
import { loadFeederReadings } from "./feeders";

function readings(count: number): EngineReading[] {
  return Array.from({ length: count }, (_, i) => ({
    sensorId: "sensor",
    kind: "heartbeat",
    state: "on",
    atMs: i,
    seq: i + 1,
  }));
}

test("loadFeederReadings paginates past 1000 rows", async () => {
  const rows = readings(2345);
  const fetchPage = vi.fn(async (from: number, to: number) => rows.slice(from, to + 1));

  const result = await loadFeederReadings("feeder", 0, fetchPage);

  expect(result).toHaveLength(2345);
  expect(result).toEqual(rows);
  expect(fetchPage.mock.calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
});

test("a full final page is followed by an empty page", async () => {
  const rows = readings(1000);
  const fetchPage = vi.fn(async (from: number, to: number) => rows.slice(from, to + 1));

  expect(await loadFeederReadings("feeder", 0, fetchPage)).toEqual(rows);
  expect(fetchPage.mock.calls).toEqual([[0, 999], [1000, 1999]]);
});

test("a failed page never produces a partial supply record", async () => {
  const fetchPage = vi.fn<() => Promise<EngineReading[]>>()
    .mockResolvedValueOnce(readings(1000))
    .mockRejectedValueOnce(new Error("page unavailable"));

  await expect(loadFeederReadings("feeder", 0, fetchPage)).rejects.toThrow("page unavailable");
});
