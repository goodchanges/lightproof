import { renderToReadableStream } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { loadCounters, loadFeederView } from "@/lib/server/feeders";
import Home from "./page";

vi.mock("@/lib/server/feeders", () => ({
  loadCounters: vi.fn(),
  loadFeederView: vi.fn(),
}));

async function renderHome() {
  const stream = await renderToReadableStream(<Home />);
  await stream.allReady;
  return new Response(stream).text();
}

test("the server renders the hero pitch and labels the board as an illustration", async () => {
  vi.mocked(loadCounters).mockResolvedValue({ sensorsOnline: 0, feedersTracked: 0, outageHours: 0 });
  vi.mocked(loadFeederView).mockResolvedValue(null);
  const html = await renderHome();
  const headline = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, "");
  expect(headline).toBe("You pay for 20 hours. Prove what you got.");
  expect(html).toContain(">illustration<");
  expect(html).toContain("Illustration: a feeder board switching between light on, light gone and proof ready.");
  expect(html).toMatch(/<a [^>]*href="\/feeder\/demo"[^>]*>See the demo feeder →<\/a>/);
  const cta = html.match(/<a [^>]*href="\/sensor"[^>]*>([\s\S]*?)<\/a>/)?.[1].replace(/<[^>]*>/g, "");
  expect(cta).toBe("Turn an old phone or laptop into a sensor");
});

test("screen readers get the final counter values with the correct precision", async () => {
  vi.mocked(loadCounters).mockResolvedValue({ sensorsOnline: 3, feedersTracked: 17, outageHours: 12.34 });
  vi.mocked(loadFeederView).mockResolvedValue(null);
  const html = await renderHome();
  const counters = html.match(/<section aria-label="Live counters"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect([...counters.matchAll(/<span class="sr-only">([^<]+)<\/span>/g)].map(match => match[1]))
    .toEqual(["3", "17", "12.3"]);
});

test("an empty directory still shows zeros and a missing DEMO has no preview", async () => {
  vi.mocked(loadCounters).mockResolvedValue({ sensorsOnline: 0, feedersTracked: 0, outageHours: 0 });
  vi.mocked(loadFeederView).mockResolvedValue(null);
  const html = await renderHome();
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

  expect(loadFeederView).toHaveBeenCalledWith("demo", expect.any(Number));
  expect(text).toContain("0 sensors online");
  expect(text).toContain("0 feeders tracked");
  expect(text).toContain("0.0 hours of outages logged this week");
  expect(html).not.toContain("See it working");
  expect(html).not.toContain("Open the demo feeder");
  expect(html).not.toContain('aria-labelledby="preview"');
  expect(html).toContain('href="/sensor?demo=1"');
});
