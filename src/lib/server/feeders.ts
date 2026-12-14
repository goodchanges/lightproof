import "server-only";
import { FEEDER_SEARCH_LIMIT, STALE_AFTER_MS, VERDICT_DAYS } from "@/lib/constants";
import { computeSupply } from "@/lib/supply/engine";
import type { EngineReading, SupplyResult } from "@/lib/supply/types";
import { DAY_MS, lagosDayStartMs } from "@/lib/time";
import type { DiscoCode } from "@/lib/discos";
import { feederNameKey } from "@/lib/feederName";
import type { Band } from "@/lib/types";
import { getDb } from "./db";

export async function searchFeeders(
  disco?: DiscoCode,
  q?: string,
): Promise<{ slug: string; name: string; disco: DiscoCode; band: Band }[]> {
  let query = getDb()
    .from("feeders")
    .select("slug, name, disco, band")
    .eq("is_demo", false);
  if (disco) query = query.eq("disco", disco);
  if (q?.trim()) {
    const key = feederNameKey(q);
    if (!key) return [];
    query = query.like("name_key", `%${key}%`);
  }

  const { data, error } = await query.order("name").limit(FEEDER_SEARCH_LIMIT);
  if (error) throw error;
  return data;
}

type Feeder = {
  id: string;
  slug: string;
  name: string;
  disco: DiscoCode;
  band: Band;
  isDemo: boolean;
};

export type FeederView = {
  feeder: Feeder;
  supply: SupplyResult;
  bandMismatch: boolean;
};

export async function getFeederBySlug(slug: string): Promise<Feeder | null> {
  const { data, error } = await getDb()
    .from("feeders")
    .select("id, slug, name, disco, band, is_demo")
    .eq("slug", slug)
    .maybeSingle<Omit<Feeder, "isDemo"> & { is_demo: boolean }>();
  if (error) throw error;
  if (!data) return null;
  const { is_demo, ...feeder } = data;
  return { ...feeder, isDemo: is_demo };
}

const PAGE_SIZE = 1_000;
// Keep UUID lists in the REST request URL short even on a large feeder.
const SENSOR_BATCH_SIZE = 100;

async function allPages<T>(fetchPage: (from: number, to: number) => Promise<T[]>): Promise<T[]> {
  const results: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = await fetchPage(from, from + PAGE_SIZE - 1);
    results.push(...page);
    if (page.length < PAGE_SIZE) return results;
  }
}

type ReadingRow = {
  id: number;
  sensor_id: string;
  kind: EngineReading["kind"];
  state: EngineReading["state"];
  at: string;
  client_seq: number;
};

export async function loadFeederReadings(
  feederId: string,
  sinceMs: number,
  fetchPage?: (from: number, to: number) => Promise<EngineReading[]>,
): Promise<EngineReading[]> {
  if (fetchPage) return allPages(fetchPage);

  const db = getDb();
  const ids = await allPages<string>(async (from, to) => {
    const { data, error } = await db
      .from("sensors")
      .select("id")
      .eq("feeder_id", feederId)
      .order("id")
      .range(from, to);
    if (error) throw error;
    return data.map((row) => row.id);
  });
  if (!ids.length) return [];

  const since = new Date(sinceMs).toISOString();
  const rows: ReadingRow[] = [];
  for (let i = 0; i < ids.length; i += SENSOR_BATCH_SIZE) {
    const batch = ids.slice(i, i + SENSOR_BATCH_SIZE);
    const readings = await allPages<ReadingRow>(async (from, to) => {
      const { data, error } = await db
        .from("readings")
        .select("id, sensor_id, kind, state, at, client_seq")
        .in("sensor_id", batch)
        .gte("at", since)
        .order("id")
        .range(from, to);
      if (error) throw error;
      return data;
    });
    for (const row of readings) rows.push(row);
  }
  if (ids.length > SENSOR_BATCH_SIZE) rows.sort((a, b) => a.id - b.id);
  return rows.map((row) => ({
    sensorId: row.sensor_id,
    kind: row.kind,
    state: row.state,
    atMs: Date.parse(row.at),
    seq: row.client_seq,
  }));
}

export async function loadFeederView(slug: string, nowMs: number): Promise<FeederView | null> {
  const feeder = await getFeederBySlug(slug);
  if (!feeder) return null;

  const windowStart = lagosDayStartMs(nowMs) - VERDICT_DAYS * DAY_MS;
  const [readings, mismatch] = await Promise.all([
    loadFeederReadings(feeder.id, windowStart - STALE_AFTER_MS),
    getDb()
      .from("sensors")
      .select("claimed_band")
      .eq("feeder_id", feeder.id)
      .neq("claimed_band", feeder.band)
      .limit(1),
  ]);
  if (mismatch.error) throw mismatch.error;

  return {
    feeder,
    supply: computeSupply({ readings, band: feeder.band, nowMs }),
    bandMismatch: mismatch.data.length > 0,
  };
}
