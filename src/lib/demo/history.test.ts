import { expect, test } from "vitest";
import { HEARTBEAT_INTERVAL_MS, VERDICT_DAYS } from "@/lib/constants";
import { computeSupply } from "@/lib/supply/engine";
import { DAY_MS, lagosDayStartMs, lagosMs, MINUTE_MS } from "@/lib/time";
import { generateDemoReadings, toDemoReadingRow } from "./history";

const nowMs = lagosMs("2026-12-14", "18:47");
const sensorIds = ["one", "two", "three"];
const opts = { nowMs, sensorIds, seed: 2026 };

test("demo history is deterministic", () => {
  expect(generateDemoReadings(opts)).toEqual(generateDemoReadings(opts));
});

test("demo history reads as broken Band A", () => {
  const readings = generateDemoReadings(opts);
  const { verdict, days, outages } = computeSupply({ readings, nowMs, band: "A" });

  expect(verdict.kind).toBe("broken");
  expect(verdict.averageHours).toBeGreaterThanOrEqual(10);
  expect(verdict.averageHours).toBeLessThanOrEqual(16);
  expect(verdict.sufficientDays).toBe(7);
  for (const day of days) {
    const start = lagosMs(day.date, "00:00");
    const count = outages.filter((o) => o.startMs >= start && o.startMs < start + DAY_MS).length;
    expect([2, 3]).toContain(count);
    expect(day.coveredMinutes - day.onMinutes).toBeGreaterThanOrEqual(8 * 60);
    expect(day.coveredMinutes - day.onMinutes).toBeLessThanOrEqual(12 * 60);
  }
  expect(outages.every((outage) => outage.durationMinutes >= 10)).toBe(true);
});

test("demo history ends on and goes quiet", () => {
  const endMs = nowMs - 20 * MINUTE_MS;
  const readings = generateDemoReadings({ ...opts, endMs });
  expect(readings.every((reading) => reading.atMs < endMs)).toBe(true);
  for (const sensorId of sensorIds) {
    const own = readings.filter((reading) => reading.sensorId === sensorId);
    expect(own.at(-1)?.state).toBe("on");
    const lastChange = own.filter((reading) => reading.kind === "change").at(-1);
    expect(lastChange?.state).toBe("on");
    expect(lastChange?.atMs).toBeLessThanOrEqual(endMs - 30 * MINUTE_MS);
  }

  const supply = computeSupply({ readings, band: "A", nowMs });
  expect(supply.now).toMatchObject({ state: "unknown", sensorsOnline: 0 });
  expect(supply.quietWhileOff).toEqual([]);

  const live = computeSupply({
    readings: [...readings, { sensorId: "live", kind: "change", state: "off", atMs: nowMs, seq: 1 }],
    band: "A",
    nowMs,
  });
  expect(live.now).toMatchObject({ state: "off", sensorsOnline: 1 });
});

test("per-sensor seq is strictly increasing in time order", () => {
  const readings = generateDemoReadings(opts);
  const start = lagosDayStartMs(nowMs) - VERDICT_DAYS * DAY_MS;
  for (const sensorId of sensorIds) {
    const own = readings.filter((reading) => reading.sensorId === sensorId);
    expect(own[0].atMs).toBe(start);
    expect(own.every((r, i) => r.seq === i + 1 && (!i || r.atMs > own[i - 1].atMs))).toBe(true);
    let nextBeat = start;
    let state = "on";
    for (const reading of own) {
      if (reading.kind === "change") {
        state = state === "on" ? "off" : "on";
      } else {
        expect(reading.atMs).toBe(nextBeat);
        nextBeat += HEARTBEAT_INTERVAL_MS;
      }
      expect(reading.state).toBe(state);
    }
    expect(nextBeat).toBeGreaterThanOrEqual(nowMs);
    expect(own.at(-1)?.atMs).toBeLessThan(nowMs);
  }
});

test("the filming cutoff can fall before Lagos midnight", () => {
  const nowMs = lagosMs("2027-01-01", "00:01");
  const endMs = nowMs - 20 * MINUTE_MS;
  const readings = generateDemoReadings({ ...opts, nowMs, endMs });
  const supply = computeSupply({ readings, nowMs, band: "A" });
  expect(supply.verdict.sufficientDays).toBe(7);
  expect(supply.outages.at(-1)?.endMs).toBeLessThanOrEqual(endMs - 30 * MINUTE_MS);
  expect(supply.now.sensorsOnline).toBe(0);
  expect(supply.quietWhileOff).toEqual([]);
});

test("demo rows preserve the sensor, sequence, state and time and are always simulated", () => {
  expect(toDemoReadingRow({
    sensorId: "one", seq: 17, state: "off", kind: "change", atMs: nowMs,
  })).toEqual({
    sensor_id: "one", client_seq: 17, state: "off", kind: "change",
    at: "2026-12-14T17:47:00.000Z", simulated: true, battery_level: null,
  });
});
