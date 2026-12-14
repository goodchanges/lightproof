import { expect, test } from "vitest";
import { lagosMs } from "@/lib/time";
import { classifyReadings } from "./accept";

const ctx = {
  nowMs: lagosMs("2026-12-15", "12:00"),
  sensorCreatedMs: lagosMs("2026-12-14", "08:00"),
  feederIsDemo: false,
};

const ok = {
  clientSeq: 1,
  kind: "change",
  state: "off",
  at: new Date(lagosMs("2026-12-15", "11:59")).toISOString(),
  batteryLevel: 0.5,
  simulated: false,
};

test("accepts a valid reading", () => {
  expect(classifyReadings([ok], ctx)).toEqual({ accepted: [ok], rejected: [] });
});

test("rejects at more than 5 min in the future", () => {
  const edge = { ...ok, at: new Date(lagosMs("2026-12-15", "12:05")).toISOString() };
  const late = { ...ok, at: new Date(lagosMs("2026-12-15", "12:05:01")).toISOString() };
  expect(classifyReadings([late, edge], ctx)).toEqual({
    accepted: [edge],
    rejected: [{ index: 0, reason: "future" }],
  });
});

test("rejects at before sensor creation minus 5 min", () => {
  const edge = { ...ok, at: new Date(lagosMs("2026-12-14", "07:55")).toISOString() };
  const early = { ...ok, at: new Date(lagosMs("2026-12-14", "07:54:59")).toISOString() };
  expect(classifyReadings([early, edge], ctx)).toEqual({
    accepted: [edge],
    rejected: [{ index: 0, reason: "too_old" }],
  });
});

test("rejects simulated reading on a real feeder", () => {
  const simulated = { ...ok, simulated: true };
  expect(classifyReadings([simulated], ctx)).toEqual({
    accepted: [],
    rejected: [{ index: 0, reason: "simulated_not_allowed" }],
  });
  expect(classifyReadings([simulated], { ...ctx, feederIsDemo: true })).toEqual({
    accepted: [simulated],
    rejected: [],
  });
});

test("rejects pause with a state and change without a state", () => {
  const raw = [{ ...ok, kind: "pause" }, { ...ok, state: null }];
  expect(classifyReadings(raw, ctx)).toEqual({
    accepted: [],
    rejected: [
      { index: 0, reason: "invalid" },
      { index: 1, reason: "invalid" },
    ],
  });
});

test("keeps index of each rejected item", () => {
  const ok2 = { ...ok, clientSeq: 2 };
  expect(classifyReadings([ok, { garbage: 1 }, ok2], ctx)).toEqual({
    accepted: [ok, ok2],
    rejected: [{ index: 1, reason: "invalid" }],
  });
});
