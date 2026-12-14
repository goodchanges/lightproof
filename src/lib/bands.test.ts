import { expect, test } from "vitest";
import { BAND_MINIMUM_HOURS } from "@/lib/bands";

test("each band has its promised minimum hours per day", () => {
  expect(BAND_MINIMUM_HOURS).toEqual({ A: 20, B: 16, C: 12, D: 8, E: 4 });
});
