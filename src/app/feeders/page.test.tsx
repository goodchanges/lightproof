import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import FeedersPage from "./page";

vi.mock("@/lib/server/feeders", () => ({
  loadCounters: async () => ({ sensorsOnline: 0, feedersTracked: 0, outageHours: 0 }),
  loadFilteredFeederSummaries: async () => [],
}));

async function emptyList(filters: Record<string, string | undefined>) {
  return renderToStaticMarkup(await FeedersPage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(filters),
  }));
}

test.each([{ q: "Oak" }, { disco: "IE" }])("empty filtered list gives search feedback for %o", async (filters) => {
  const html = await emptyList(filters);
  expect(html).toContain("No feeders match your search.");
  expect(html).not.toContain("No feeders yet.");
  expect(html).toMatch(/No feeders match your search\.\s*<a [^>]*href="\/sensor"[^>]*>Add a sensor/);
});

test("the unfiltered empty list still invites the first sensor", async () => {
  const html = await emptyList({});
  expect(html).toContain("No feeders yet.");
  expect(html).toContain("Be the first to add a sensor.");
});
