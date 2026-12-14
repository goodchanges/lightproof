import { expect, test } from "vitest";
import { shareText, shareUrl } from "./share";

const feeder = {
  feederName: "Oak Road",
  discoName: "Ikeja Electric",
  band: "A",
  isDemo: false,
  verdict: { kind: "broken", bandMinimum: 20, averageHours: 11.44, sufficientDays: 5 },
} as const;

test("broken names the band, promise, average and days", () => {
  expect(shareText(feeder)).toBe(
    "Oak Road (Ikeja Electric) is Band A: promised at least 20 h of light a day, measured 11.4 h/day over 5 days. Independent proof by LightProof.",
  );
});

test("kept gives credit for meeting the band promise", () => {
  expect(shareText({
    ...feeder,
    band: "C",
    verdict: { kind: "kept", bandMinimum: 12, averageHours: 13.72, sufficientDays: 6 },
  })).toBe("Oak Road (Ikeja Electric) is Band C: measured 13.7 h/day over 6 days, meeting the 12 h promise. Tracked by LightProof.");
});

test("whole hours keep a single decimal place", () => {
  expect(shareText({ ...feeder, verdict: { ...feeder.verdict, averageHours: 11 } })).toContain("11.0 h/day");
});

test("insufficient gives no numbers beyond the feeder name", () => {
  const text = shareText({
    ...feeder,
    feederName: "Road 12",
    verdict: { kind: "insufficient", bandMinimum: 20, averageHours: null, sufficientDays: 2 },
  });
  expect(text).toBe("Tracking light on Road 12 (Ikeja Electric) with LightProof. Add a sensor to help build the record.");
  expect(text.replace("Road 12", "")).not.toMatch(/\d/);
});

test("DEMO always leads the message", () => {
  expect(shareText({ ...feeder, isDemo: true })).toBe(`DEMO: ${shareText(feeder)}`);
});

test("the X intent encodes text and URL as two independent parameters", () => {
  const text = "Oak & Pine + Road #5 — 90%";
  const url = "https://example.org/feeder/oak?name=a+b&town=Jos#record";
  const intent = new URL(shareUrl(text, url));
  expect(intent.origin + intent.pathname).toBe("https://x.com/intent/tweet");
  expect([...intent.searchParams]).toEqual([["text", text], ["url", url]]);
  expect(intent.hash).toBe("");
});
