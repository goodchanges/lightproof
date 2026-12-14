import { z } from "zod";
import { BANDS } from "@/lib/bands";
import { DEMO_FEEDER_SLUG } from "@/lib/constants";
import { prefixedStore, type KeyValueStore, type SensorMode } from "./storage";

const schema = z.object({
  sensorId: z.uuid(),
  token: z.string().min(1),
  feederSlug: z.string().min(1),
  feederName: z.string().min(1),
  band: z.enum(BANDS),
  isDemo: z.boolean(),
});

export type SensorCredentials = z.infer<typeof schema>;

export function loadCredentials(store: KeyValueStore, mode: SensorMode): SensorCredentials | null {
  const saved = store.getItem("credentials");
  return saved ? parseCredentials(JSON.parse(saved), mode) : null;
}

export function parseCredentials(value: unknown, mode: SensorMode): SensorCredentials {
  const credentials = schema.parse(value);
  const demo = mode === "demo";
  if (credentials.isDemo !== demo || (credentials.feederSlug === DEMO_FEEDER_SLUG) !== demo) {
    throw new Error("Sensor mode mismatch");
  }
  return credentials;
}

export function saveCredentials(store: KeyValueStore, credentials: SensorCredentials) {
  store.setItem("credentials", JSON.stringify(credentials));
}

// Keep a previous tab's delayed upload isolated from any replacement sensor.
export function sensorDataStore(store: KeyValueStore, sensorId: string): KeyValueStore {
  return prefixedStore(store, `${sensorId}.`);
}

export function clearCredentials(store: KeyValueStore, sensorId: string) {
  const data = sensorDataStore(store, sensorId);
  for (const key of ["queue", "paused", "sinceMs", "state", "lastUpload", "simCharging"]) {
    data.removeItem(key);
  }
  const saved = store.getItem("credentials");
  if (saved && schema.parse(JSON.parse(saved)).sensorId === sensorId) {
    store.removeItem("credentials");
  }
}
