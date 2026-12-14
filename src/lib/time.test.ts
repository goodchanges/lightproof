import { expect, test } from "vitest";
import { lagosClock, lagosDateString, lagosDayStartMs, lagosMs } from "@/lib/time";

test("Lagos midnight falls at 23:00 UTC the previous day", () => {
  expect(lagosMs("2026-12-15", "00:00")).toBe(Date.UTC(2026, 11, 14, 23, 0));
});

test("23:30 UTC belongs to the next Lagos day", () => {
  expect(lagosDateString(Date.UTC(2026, 11, 14, 23, 30))).toBe("2026-12-15");
});

test("22:59 UTC still belongs to the same Lagos day", () => {
  expect(lagosDateString(Date.UTC(2026, 11, 14, 22, 59))).toBe("2026-12-14");
});

test("finds the start of the Lagos day for a midday reading", () => {
  expect(lagosDayStartMs(Date.UTC(2026, 11, 15, 11, 0))).toBe(
    Date.UTC(2026, 11, 14, 23, 0),
  );
});

test("formats the Lagos clock as HH:MM", () => {
  expect(lagosClock(Date.UTC(2026, 11, 14, 20, 4))).toBe("21:04");
});
