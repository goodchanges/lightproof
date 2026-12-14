import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/reports/route";
import { REPORT_COOLDOWN_MS } from "@/lib/constants";
import { getDb } from "./db";
import { loadReports } from "./reports";

vi.mock("./db", () => ({ getDb: vi.fn() }));

const nowMs = Date.parse("2026-12-14T20:04:00Z");
const input = { feederSlug: "demo", deviceKey: randomUUID(), state: "off" };

function mockDatabase(fetch: typeof globalThis.fetch) {
  vi.spyOn(Date, "now").mockReturnValue(nowMs);
  vi.mocked(getDb).mockReturnValue(createClient("https://fixture.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch },
  }));
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(getDb).mockReset();
});

function submit(body: string) {
  return POST(new Request("http://localhost/api/reports", { method: "POST", body }));
}

test("a report uses server time, even if the client supplies a timestamp", async () => {
  const inserts: unknown[] = [];
  mockDatabase(async (url, init) => {
    if (String(url).includes("/feeders?")) return Response.json([{ id: "feeder" }]);
    if (init?.method === "GET") return Response.json([]);
    inserts.push(JSON.parse(String(init?.body)));
    return new Response(null, { status: 201 });
  });
  const response = await submit(JSON.stringify({ ...input, at: "2000-01-01T00:00:00Z" }));
  expect(response.status).toBe(201);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual({ ok: true });
  expect(inserts).toEqual([{
    feeder_id: "feeder", state: "off", at: new Date(nowMs).toISOString(), device_key: input.deviceKey,
  }]);
});

test.each([
  [0, "1"], // A report exactly ten minutes old is still in cooldown.
  [60_001, "61"],
  [REPORT_COOLDOWN_MS + 500, "600"], // A slightly future timestamp cannot extend the wait.
] as const)("cooldown with %i ms left returns a bounded Retry-After", async (remaining, seconds) => {
  const cutoff = nowMs - REPORT_COOLDOWN_MS;
  const requests: URL[] = [];
  mockDatabase(async (url) => {
    const request = new URL(String(url));
    requests.push(request);
    if (request.pathname.endsWith("/feeders")) return Response.json([{ id: "feeder" }]);
    return Response.json([{ at: new Date(cutoff + remaining).toISOString() }]);
  });

  const response = await submit(JSON.stringify(input));
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe(seconds);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual({ error: "cooldown" });
  expect(requests).toHaveLength(2);
  const query = requests[1].searchParams;
  expect(query.get("select")).toBe("at");
  expect(query.get("feeder_id")).toBe("eq.feeder");
  expect(query.get("device_key")).toBe(`eq.${input.deviceKey}`);
  expect(query.get("at")).toBe(`gte.${new Date(cutoff).toISOString()}`);
  expect(query.get("order")).toBe("at.desc");
  expect(query.get("limit")).toBe("1");
});

test("invalid JSON, unknown feeders and database failures return private, uncached errors", async () => {
  mockDatabase(async () => Response.json([]));
  const invalid = await submit("{");
  expect(getDb).not.toHaveBeenCalled();
  const missing = await submit(JSON.stringify(input));
  vi.mocked(getDb).mockImplementation(() => { throw new Error(input.deviceKey); });
  const failed = await submit(JSON.stringify(input));
  for (const response of [invalid, missing, failed]) {
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  }
  expect([invalid.status, missing.status, failed.status]).toEqual([400, 404, 500]);
  expect(await invalid.json()).toEqual({ error: "invalid" });
  expect(await missing.json()).toEqual({ error: "not_found" });
  expect(await failed.json()).toEqual({ error: "internal" });
});

test("loadReports paginates and returns only state and time", async () => {
  const queries: URLSearchParams[] = [];
  const row = { state: "on", at: new Date(nowMs).toISOString(), device_key: input.deviceKey };
  mockDatabase(async (url) => {
    const query = new URL(String(url)).searchParams;
    queries.push(query);
    return Response.json(query.get("offset") === "0" ? Array(1000).fill(row) : [row]);
  });
  const reports = await loadReports("feeder", nowMs);
  expect(reports).toHaveLength(1001);
  expect(reports[1000]).toEqual({ state: "on", atMs: nowMs });
  expect(queries.map((p) => p.get("offset"))).toEqual(["0", "1000"]);
  for (const query of queries) {
    expect(query.get("select")).toBe("state,at");
    expect(query.get("feeder_id")).toBe("eq.feeder");
    expect(query.get("at")).toBe(`gte.${row.at}`);
    expect(query.get("order")).toBe("id.asc");
    expect(query.get("limit")).toBe("1000");
  }
});
