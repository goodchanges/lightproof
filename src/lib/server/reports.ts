import "server-only";
import { REPORT_COOLDOWN_MS } from "@/lib/constants";
import type { ReportInput } from "@/lib/readings/schema";
import type { NeighbourReport } from "@/lib/supply/reports";
import { getDb } from "./db";
import { allPages } from "./pagination";

export async function insertReport(
  input: ReportInput,
  nowMs: number,
  onCooldown?: (seconds: number) => void,
): Promise<"created" | "not_found" | "cooldown"> {
  const db = getDb();
  const { data: feeder, error: lookupError } = await db
    .from("feeders")
    .select("id")
    .eq("slug", input.feederSlug)
    .maybeSingle();
  if (lookupError) throw lookupError;
  if (!feeder) return "not_found";

  const { data: recent, error: checkError } = await db
    .from("reports")
    .select("at")
    .eq("feeder_id", feeder.id)
    .eq("device_key", input.deviceKey)
    .gte("at", new Date(nowMs - REPORT_COOLDOWN_MS).toISOString())
    .order("at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (checkError) throw checkError;
  if (recent) {
    // The exact cutoff is still in the cooldown window.
    const remainingMs = Date.parse(recent.at) + REPORT_COOLDOWN_MS - nowMs;
    const seconds = Math.ceil(remainingMs / 1000);
    onCooldown?.(Math.min(REPORT_COOLDOWN_MS / 1000, Math.max(1, seconds)));
    return "cooldown";
  }

  const { error } = await db.from("reports").insert({
    feeder_id: feeder.id,
    state: input.state,
    at: new Date(nowMs).toISOString(),
    device_key: input.deviceKey,
  });
  if (error) throw error;
  return "created";
}

export async function loadReports(feederId: string, sinceMs: number): Promise<NeighbourReport[]> {
  const since = new Date(sinceMs).toISOString();
  return allPages(async (from, to) => {
    const { data, error } = await getDb()
      .from("reports")
      .select("state, at")
      .eq("feeder_id", feederId)
      .gte("at", since)
      .order("id")
      .range(from, to);
    if (error) throw error;
    return data.map(({ state, at }) => ({ state, atMs: Date.parse(at) }));
  });
}
