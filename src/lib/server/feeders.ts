import "server-only";
import { cache } from "react";
import { sortFeederSummaries, type FeederSummary } from "@/lib/feeders/summary";
import { FEEDER_SEARCH_LIMIT, STALE_AFTER_MS, VERDICT_DAYS } from "@/lib/constants";
import { computeSupply } from "@/lib/supply/engine";
import { attachNeighbourCounts, type NeighbourReport, type ReportedOutage } from "@/lib/supply/reports";
import type { EngineReading, SupplyResult } from "@/lib/supply/types";
import { DAY_MS, lagosDayStartMs } from "@/lib/time";
import type { DiscoCode } from "@/lib/discos";
import { feederNameKey } from "@/lib/feederName";
import type { Band } from "@/lib/types";
import { getDb } from "./db";
import { allPages } from "./pagination";
import { loadReports } from "./reports";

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
  reports: NeighbourReport[];
  outages: ReportedOutage[];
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

// Keep UUID lists in the REST request URL short even on a large feeder.
const SENSOR_BATCH_SIZE = 100;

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
  const sinceMs = windowStart - STALE_AFTER_MS;
  const [readings, reports, mismatch] = await Promise.all([
    loadFeederReadings(feeder.id, sinceMs),
    loadReports(feeder.id, sinceMs),
    getDb()
      .from("sensors")
      .select("claimed_band")
      .eq("feeder_id", feeder.id)
      .neq("claimed_band", feeder.band)
      .limit(1),
  ]);
  if (mismatch.error) throw mismatch.error;

  const supply = computeSupply({ readings, band: feeder.band, nowMs });
  return {
    feeder,
    supply,
    reports,
    outages: attachNeighbourCounts(supply.outages, reports),
    bandMismatch: mismatch.data.length > 0,
  };
}

type DirectoryFeeder = Omit<Feeder, "isDemo"> & {
  name_key: string;
  sensors: { count: number }[];
};

async function summarizeFeeder(feeder: DirectoryFeeder, nowMs: number): Promise<FeederSummary> {
  const { id, slug, name, disco, band } = feeder;
  const windowStart = lagosDayStartMs(nowMs) - VERDICT_DAYS * DAY_MS;
  const readings = await loadFeederReadings(id, windowStart - STALE_AFTER_MS);
  const { verdict, days, now } = computeSupply({ readings, band, nowMs });
  const outageMinutes7d = days.reduce(
    (sum, day) => sum + day.coveredMinutes - day.onMinutes, 0,
  );
  return {
    slug, name, disco, band, verdict, outageMinutes7d,
    sensorsOnline: now.sensorsOnline,
    shortfall: verdict.averageHours === null ? null : verdict.bandMinimum - verdict.averageHours,
  };
}

// Both the list and its global counters use the same request-scoped snapshot.
// A registered but silent sensor still counts toward feedersTracked.
const loadDirectory = cache(async (nowMs: number) => {
  const feeders = await allPages<DirectoryFeeder>(async (from, to) => {
    const { data, error } = await getDb()
      .from("feeders")
      .select("id, slug, name, name_key, disco, band, sensors(count)")
      .eq("is_demo", false)
      .order("id")
      .range(from, to)
      .returns<DirectoryFeeder[]>();
    if (error) throw error;
    return data;
  });

  // Bound concurrent reading downloads, retaining only the summary for each feeder.
  const summaries: FeederSummary[] = [];
  const concurrency = 5;
  for (let i = 0; i < feeders.length; i += concurrency) {
    const batch = feeders.slice(i, i + concurrency);
    summaries.push(...await Promise.all(batch.map((feeder) => summarizeFeeder(feeder, nowMs))));
  }
  const outageMinutes = summaries.reduce((sum, row) => sum + row.outageMinutes7d, 0);
  return {
    summaries: sortFeederSummaries(summaries),
    nameKeys: new Map(feeders.map((feeder) => [feeder.slug, feeder.name_key])),
    counters: {
      sensorsOnline: summaries.reduce((sum, row) => sum + row.sensorsOnline, 0),
      feedersTracked: feeders.filter((feeder) => feeder.sensors[0]?.count > 0).length,
      outageHours: Math.round((outageMinutes / 60) * 10) / 10,
    },
  };
});

export async function loadFeederSummaries(nowMs: number): Promise<FeederSummary[]> {
  return (await loadDirectory(nowMs)).summaries;
}

export async function loadFilteredFeederSummaries(nowMs: number, disco: string, q: string) {
  if (!disco && !q) return loadFeederSummaries(nowMs);

  const key = feederNameKey(q);
  if (q && !key) return [];
  const { summaries, nameKeys } = await loadDirectory(nowMs);
  return summaries.filter((row) =>
    (!disco || row.disco === disco) && (!key || nameKeys.get(row.slug)?.includes(key)),
  );
}

export async function loadCounters(nowMs: number): Promise<{
  sensorsOnline: number;
  feedersTracked: number;
  outageHours: number;
}> {
  return (await loadDirectory(nowMs)).counters;
}
