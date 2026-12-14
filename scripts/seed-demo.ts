import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  BATCH_MAX,
  DEMO_FEEDER_BAND,
  DEMO_FEEDER_SLUG,
  MINUTE_MS,
  SENSOR_TOKEN_BYTES,
} from "../src/lib/constants";
import { generateDemoReadings, toDemoReadingRow } from "../src/lib/demo/history";

const SEED_AGENT = "demo-seed";
const DELETE_BATCH = 100;

async function findSensors(db: SupabaseClient, feederId: string, all: boolean) {
  // Finish paging before deleting anything so offsets cannot skip sensors.
  const ids: string[] = [];
  for (let from = 0; ; from += DELETE_BATCH) {
    let query = db.from("sensors").select("id").eq("feeder_id", feederId);
    if (!all) query = query.eq("user_agent", SEED_AGENT);
    const { data, error } = await query.order("id").range(from, from + DELETE_BATCH - 1);
    if (error) throw error;
    for (const row of data) ids.push(row.id);
    if (data.length < DELETE_BATCH) return ids;
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--all")) throw new Error("Unknown argument");
  const all = args.includes("--all");
  process.loadEnvFile(".env.local");
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing database configuration");
  const db = createClient(url, key, { auth: { persistSession: false } });

  const { data: feeder, error } = await db
    .from("feeders")
    .select("id, is_demo")
    .eq("slug", DEMO_FEEDER_SLUG)
    .single();
  if (error || !feeder?.id || feeder.is_demo !== true) {
    throw new Error("DEMO feeder could not be verified");
  }

  const oldIds = await findSensors(db, feeder.id, all);
  const nowMs = Date.now();
  const sensorIds = Array.from({ length: 3 }, () => randomUUID());
  // The simulated votes must have expired before the live socket demonstration.
  const readings = generateDemoReadings({
    nowMs, endMs: nowMs - 20 * MINUTE_MS, sensorIds, seed: 2026,
  });
  const lastSeen = new Map<string, number>();
  for (const reading of readings) lastSeen.set(reading.sensorId, reading.atMs);
  const sensors = sensorIds.map((id) => {
    const lastMs = lastSeen.get(id);
    if (lastMs === undefined) throw new Error("Missing generated readings");
    return {
      id,
      feeder_id: feeder.id,
      claimed_band: DEMO_FEEDER_BAND,
      user_agent: SEED_AGENT,
      token_hash: createHash("sha256").update(randomBytes(SENSOR_TOKEN_BYTES)).digest("hex"),
      last_seen_at: new Date(lastMs).toISOString(),
    };
  });

  // The readings foreign key has no cascade. Only use IDs from the scoped lookup.
  let readingsDeleted = 0;
  for (let i = 0; i < oldIds.length; i += DELETE_BATCH) {
    const { count, error } = await db.from("readings")
      .delete({ count: "exact" })
      .in("sensor_id", oldIds.slice(i, i + DELETE_BATCH));
    if (error || count === null) throw new Error("Reading deletion failed");
    readingsDeleted += count;
  }
  let sensorsDeleted = 0;
  for (let i = 0; i < oldIds.length; i += DELETE_BATCH) {
    let query = db.from("sensors").delete({ count: "exact" })
      .eq("feeder_id", feeder.id)
      .in("id", oldIds.slice(i, i + DELETE_BATCH));
    if (!all) query = query.eq("user_agent", SEED_AGENT);
    const { count, error } = await query;
    if (error || count === null) throw new Error("Sensor deletion failed");
    sensorsDeleted += count;
  }

  const created = await db.from("sensors").insert(sensors);
  if (created.error) throw created.error;
  let readingsInserted = 0;
  for (let i = 0; i < readings.length; i += BATCH_MAX) {
    const rows = readings.slice(i, i + BATCH_MAX).map(toDemoReadingRow);
    const { error } = await db.from("readings").insert(rows);
    if (error) throw error;
    readingsInserted += rows.length;
  }

  console.log({
    sensorsDeleted, readingsDeleted, sensorsCreated: sensors.length, readingsInserted,
  });
}

main().catch(() => {
  // Raw client errors could contain request details.
  console.error("DEMO seed aborted.");
  process.exitCode = 1;
});
