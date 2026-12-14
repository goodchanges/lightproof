import { expect, test } from "vitest";
import { formatDuration, formatHours } from "@/lib/format";

test("shows hours to one decimal place", () => {
  expect(formatHours(11.44)).toBe("11.4");
});

test("pads minutes when showing hours", () => {
  expect(formatDuration(185)).toBe("3 h 05 min");
});

test("shows only minutes for durations under an hour", () => {
  expect(formatDuration(45)).toBe("45 min");
});
