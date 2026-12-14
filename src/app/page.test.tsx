import { renderToReadableStream } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { loadCounters, loadFeederView } from "@/lib/server/feeders";
import Home from "./page";

vi.mock("@/lib/server/feeders", () => ({
  loadCounters: vi.fn(),
  loadFeederView: vi.fn(),
}));

test("an empty directory still shows zeros and a missing DEMO has no preview", async () => {
  vi.mocked(loadCounters).mockResolvedValue({ sensorsOnline: 0, feedersTracked: 0, outageHours: 0 });
  vi.mocked(loadFeederView).mockResolvedValue(null);
  const stream = await renderToReadableStream(<Home />);
  await stream.allReady;
  const html = await new Response(stream).text();
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

  expect(loadFeederView).toHaveBeenCalledWith("demo", expect.any(Number));
  expect(text).toContain("0 sensors online");
  expect(text).toContain("0 feeders tracked");
  expect(text).toContain("0.0 hours of outages logged this week");
  expect(html).not.toContain("See it working");
  expect(html).not.toContain('href="/feeder/demo"');
  expect(html).toContain('href="/sensor?demo=1"');
});
