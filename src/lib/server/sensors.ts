import "server-only";
import { randomInt } from "node:crypto";
import {
  DEMO_FEEDER_BAND,
  DEMO_FEEDER_SLUG,
  FEEDER_SLUG_SUFFIX_LENGTH,
} from "@/lib/constants";
import { feederNameKey, feederSlug } from "@/lib/feederName";
import type { ReadingInput, RegisterSensorInput } from "@/lib/readings/schema";
import type { Band } from "@/lib/types";
import { getDb } from "./db";
import { hashToken, newSensorToken } from "./tokens";

type Feeder = {
  id: string;
  slug: string;
  name: string;
  band: Band;
  is_demo: boolean;
};

const feederColumns = "id, slug, name, band, is_demo";

function slugSuffix(): string {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  return Array.from(
    { length: FEEDER_SLUG_SUFFIX_LENGTH },
    () => letters[randomInt(letters.length)],
  ).join("");
}

async function resolveFeeder(input: RegisterSensorInput): Promise<Feeder> {
  const db = getDb();
  if ("demo" in input) {
    const { data, error } = await db
      .from("feeders")
      .select(feederColumns)
      .eq("slug", DEMO_FEEDER_SLUG)
      .eq("is_demo", true)
      .single<Feeder>();
    if (error) throw error;
    return data;
  }

  const { disco, feederName: name, band } = input;
  const nameKey = feederNameKey(name);
  const baseSlug = feederSlug(disco, name);

  async function findExisting() {
    const { data, error } = await db
      .from("feeders")
      .select(feederColumns)
      .eq("disco", disco)
      .eq("name_key", nameKey)
      .eq("is_demo", false)
      .maybeSingle<Feeder>();
    if (error) throw error;
    return data;
  }

  const existing = await findExisting();
  if (existing) return existing;

  let slug = baseSlug;
  for (;;) {
    const { data, error } = await db
      .from("feeders")
      .insert({ disco, name, name_key: nameKey, band, slug })
      .select(feederColumns)
      .single<Feeder>();
    if (!error) return data;
    if (error.code !== "23505") throw error;

    // A concurrent registration may have won the (disco, name_key) race.
    const winner = await findExisting();
    if (winner) return winner;
    if (slug !== baseSlug) throw error;
    slug = `${baseSlug}-${slugSuffix()}`;
  }
}

export async function registerSensor(
  input: RegisterSensorInput,
  userAgent: string | null,
): Promise<{
  sensorId: string;
  token: string;
  feederSlug: string;
  feederName: string;
  band: Band;
  isDemo: boolean;
}> {
  const feeder = await resolveFeeder(input);
  const token = newSensorToken();
  const { data, error } = await getDb()
    .from("sensors")
    .insert({
      feeder_id: feeder.id,
      claimed_band: "demo" in input ? DEMO_FEEDER_BAND : input.band,
      token_hash: hashToken(token),
      user_agent: userAgent,
    })
    .select("id")
    .single<{ id: string }>();
  if (error) throw error;

  return {
    sensorId: data.id,
    token,
    feederSlug: feeder.slug,
    feederName: feeder.name,
    band: feeder.band,
    isDemo: feeder.is_demo,
  };
}

export async function getSensorAuth(sensorId: string): Promise<{
  id: string;
  tokenHash: string;
  createdMs: number;
  feederIsDemo: boolean;
} | null> {
  const { data, error } = await getDb()
    .from("sensors")
    .select("id, token_hash, created_at, feeders!inner(is_demo)")
    .eq("id", sensorId)
    .maybeSingle<{
      id: string;
      token_hash: string;
      created_at: string;
      feeders: { is_demo: boolean };
    }>();
  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    tokenHash: data.token_hash,
    createdMs: Date.parse(data.created_at),
    feederIsDemo: data.feeders.is_demo,
  };
}

export async function insertReadings(
  sensorId: string,
  readings: ReadingInput[],
): Promise<{ inserted: number }> {
  if (readings.length === 0) return { inserted: 0 };

  const rows = readings.map((reading) => ({
    sensor_id: sensorId,
    client_seq: reading.clientSeq,
    kind: reading.kind,
    state: reading.state,
    at: new Date(reading.at).toISOString(),
    battery_level: reading.batteryLevel,
    simulated: reading.simulated,
  }));
  const { data, error } = await getDb()
    .from("readings")
    .upsert(rows, { onConflict: "sensor_id,client_seq", ignoreDuplicates: true })
    .select("client_seq");
  if (error) throw error;
  return { inserted: data.length };
}

export async function touchSensor(sensorId: string, nowMs: number): Promise<void> {
  const { error } = await getDb()
    .from("sensors")
    .update({ last_seen_at: new Date(nowMs).toISOString() })
    .eq("id", sensorId);
  if (error) throw error;
}
