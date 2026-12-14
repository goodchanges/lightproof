import { expect, test } from "vitest";
import { DAY_MS, lagosMs, MINUTE_MS } from "@/lib/time";
import { computeSupply } from "./engine";
import { change, hb, pause, resume } from "./testHelpers";
import type { EngineReading } from "./types";

const nowMs = lagosMs("2026-12-15", "12:00");
const today = lagosMs("2026-12-15", "00:00");
const at = (clock: string) => lagosMs("2026-12-14", clock);

function supply(readings: EngineReading[]) {
  return computeSupply({ readings, band: "A", nowMs });
}

test("no readings → all unknown, insufficient", () => {
  const result = supply([]);
  expect(result.days).toHaveLength(7);
  expect(result.days[6].date).toBe("2026-12-14");
  expect(result.today).toMatchObject({ date: "2026-12-15", partial: true });
  for (const day of [...result.days, result.today]) {
    expect(day.minutes).toHaveLength(1440);
    expect(day.minutes.every((m) => m === "unknown")).toBe(true);
    expect(day.coverage).toBe(0);
    expect(day.measuredHours).toBeNull();
  }
  expect(result.verdict.kind).toBe("insufficient");
  expect(result.now).toEqual({ state: "unknown", sinceMs: null, sensorsOnline: 0 });
  expect(result.outages).toEqual([]);
});

test("one sensor always on", () => {
  const result = supply(hb("s1", lagosMs("2026-12-08", "00:00"), nowMs, "on"));
  for (const day of result.days) {
    expect(day).toMatchObject({ onMinutes: 1440, measuredHours: 24, sufficient: true });
  }
  expect(result.verdict).toEqual({
    kind: "kept", averageHours: 24, sufficientDays: 7, bandMinimum: 20,
  });
  expect(result.confidence).toEqual({ sensorCount: 1, coverage: 1, mostlySingleSensor: true });
  expect(result.today).toMatchObject({
    partial: true, sufficient: false, coveredMinutes: 720, coverage: 1, measuredHours: 24,
  });
  expect(result.today.minutes.slice(720).every((m) => m === "unknown")).toBe(true);
});

test("outage measured", () => {
  const result = supply([
    ...hb("s1", at("00:00"), at("20:00"), "on"),
    change("s1", at("20:00"), "off"),
    ...hb("s1", at("20:05"), at("23:00"), "off"),
    change("s1", at("23:00"), "on"),
    ...hb("s1", at("23:05"), today, "on"),
  ]);
  expect(result.days[6]).toMatchObject({ onMinutes: 1260, measuredHours: 21 });
  expect(result.outages).toEqual([{
    startMs: at("20:00"), endMs: at("23:00"), durationMinutes: 180,
    startUncertain: false, endUncertain: false,
  }]);
});

test("quiet sensor is unknown not off", () => {
  const result = supply([
    ...hb("s1", at("00:00"), at("10:00"), "on"),
    ...hb("s1", at("14:00"), today, "on"),
  ]);
  const day = result.days[6];
  expect(day.minutes.filter((m) => m === "unknown")).toHaveLength(229);
  expect(day.coverage).toBe(1211 / 1440);
  expect(day.measuredHours).toBe(24);
  expect(day.sufficient).toBe(true);
  expect(result.outages).toEqual([]);
});

test("pause makes unknown", () => {
  const day = supply([
    ...hb("s1", at("00:00"), at("10:00"), "on"),
    pause("s1", at("10:00")),
    resume("s1", at("11:00"), "on"),
    ...hb("s1", at("11:05"), today, "on"),
  ]).days[6];
  expect(day.minutes.filter((m) => m === "unknown")).toHaveLength(60);
  expect(day.onMinutes).toBe(1380);
});

function briefOutage(restored: string) {
  return supply([
    ...hb("s1", at("00:00"), at("21:05"), "on"),
    change("s1", at("21:04:10"), "off"),
    change("s1", at(restored), "on"),
    ...hb("s1", at("21:10"), today, "on"),
  ]);
}

test("one-minute blip ignored", () => {
  const result = briefOutage("21:05:40");
  expect(result.days[6].onMinutes).toBe(1440);
  expect(result.outages).toEqual([]);
});

test("two-minute off counts", () => {
  const result = briefOutage("21:06:40");
  expect(result.days[6].onMinutes).toBe(1438);
  expect(result.outages[0]).toMatchObject({
    startMs: at("21:05"), endMs: at("21:07"), durationMinutes: 2,
  });
});

test("majority of three", () => {
  const result = supply([
    ...hb("s1", at("00:00"), today, "on"),
    ...hb("s2", at("00:00"), today, "on"),
    ...hb("s3", at("00:00"), today, "off"),
  ].reverse());
  expect(result.days[6]).toMatchObject({ onMinutes: 1440, singleSensorMinutes: 0 });
  expect(result.confidence.mostlySingleSensor).toBe(false);
});

test("tie is unknown", () => {
  const result = supply([
    ...hb("s1", at("00:00"), today, "on"),
    ...hb("s2", at("00:00"), today, "off"),
  ]);
  expect(result.days[6].coveredMinutes).toBe(0);
  expect(result.outages).toEqual([]);
});

test("coverage below 0.8 is insufficient", () => {
  const day = supply(hb("s1", at("00:00"), at("19:00"), "on")).days[6];
  expect(day.coveredMinutes).toBe(1151);
  expect(day.measuredHours).toBeNull();
  expect(day.sufficient).toBe(false);
});

function halfDays(dates: string[]) {
  return dates.flatMap((date) => {
    const start = lagosMs(date, "00:00");
    const noon = lagosMs(date, "12:00");
    return [...hb("s1", start, noon, "on"), ...hb("s1", noon, start + DAY_MS, "off")];
  });
}

test("verdict broken", () => {
  const result = supply(halfDays(["2026-12-12", "2026-12-13", "2026-12-14"]));
  expect(result.verdict).toEqual({
    kind: "broken", averageHours: 12, sufficientDays: 3, bandMinimum: 20,
  });
});

test("exactly 20 hours on average keeps the promise even with fractional days", () => {
  function withOnMinutes(minutes: number[]) {
    return supply(minutes.flatMap((on, i) => {
      const start = lagosMs("2026-12-12", "00:00") + i * DAY_MS;
      const cutoff = start + on * MINUTE_MS;
      return [...hb("s1", start, cutoff, "on"), ...hb("s1", cutoff, start + DAY_MS, "off")];
    })).verdict;
  }

  // 3,600 minutes over three days is exactly 20 h/day.
  expect(withOnMinutes([1201, 1205, 1194])).toMatchObject({ kind: "kept", averageHours: 20 });
  expect(withOnMinutes([1201, 1205, 1193]).kind).toBe("broken");
});

test("two sufficient days are not enough", () => {
  const result = supply(halfDays(["2026-12-13", "2026-12-14"]));
  expect(result.verdict).toMatchObject({
    kind: "insufficient", sufficientDays: 2, averageHours: null,
  });
});

test("outage across midnight is one outage", () => {
  const startMs = lagosMs("2026-12-13", "22:00");
  const endMs = at("02:00");
  const result = supply([
    ...hb("s1", lagosMs("2026-12-13", "00:00"), startMs, "on"),
    ...hb("s1", startMs, endMs, "off"),
    ...hb("s1", endMs, today, "on"),
  ]);
  expect(result.outages).toHaveLength(1);
  expect(result.outages[0]).toMatchObject({ startMs, endMs, durationMinutes: 240 });
});

test("ongoing outage", () => {
  const sinceMs = lagosMs("2026-12-15", "11:00");
  const result = supply([
    ...hb("s1", today, sinceMs, "on"),
    change("s1", sinceMs, "off"),
    ...hb("s1", lagosMs("2026-12-15", "11:05"), nowMs, "off"),
  ]);
  expect(result.now).toEqual({ state: "off", sinceMs, sensorsOnline: 1 });
  expect(result.outages.at(-1)).toMatchObject({ endMs: null, durationMinutes: 60 });
});

test("quiet while off is marked", () => {
  const result = supply([
    ...hb("s1", at("00:00"), at("20:00"), "on"),
    change("s1", at("20:00"), "off"),
    ...hb("s1", at("20:05"), at("20:30"), "off"),
  ]);
  expect(result.quietWhileOff).toEqual([{ sensorId: "s1", atMs: at("20:25") }]);
  expect(result.outages[0]).toMatchObject({ endMs: at("20:41"), endUncertain: true });
});

test("3 sensors × 8 days of 5-minute heartbeats computes in under 500 ms", () => {
  const readings = ["s1", "s2", "s3"].flatMap((id) =>
    hb(id, nowMs - 8 * DAY_MS, nowMs, "on"),
  );
  expect(readings).toHaveLength(6912);
  const start = performance.now();
  const result = supply(readings);
  const elapsedMs = performance.now() - start;
  expect(result.verdict.averageHours).toBe(24);
  expect(result.now.sensorsOnline).toBe(3);
  expect(elapsedMs).toBeLessThan(500);
});
