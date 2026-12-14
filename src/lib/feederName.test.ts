import { expect, test } from "vitest";
import { feederNameKey, feederSlug } from "@/lib/feederName";

test("normalizes case, whitespace and trailing punctuation", () => {
  expect(feederNameKey("  Ikoyi 11kV  Feeder! ")).toBe("ikoyi 11kv feeder");
});

test("treats hyphens and underscores as word separators", () => {
  expect(feederNameKey("Ikoyi-11KV_feeder")).toBe("ikoyi 11kv feeder");
});

test("prefixes the feeder slug with the lower-case DisCo code", () => {
  expect(feederSlug("IE", "Ikoyi 11kV Feeder")).toBe("ie-ikoyi-11kv-feeder");
});

test("folds accents in feeder names and slugs", () => {
  expect(feederNameKey("Ọ̀bá Road")).toBe("oba road");
  expect(feederSlug("IBEDC", "Ọ̀bá Road")).toBe("ibedc-oba-road");
});
