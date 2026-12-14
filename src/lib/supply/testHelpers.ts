import { HEARTBEAT_INTERVAL_MS } from "@/lib/constants";
import { MINUTE_MS } from "@/lib/time";
import type { PowerState } from "@/lib/types";
import type { EngineReading } from "./types";

let seq = 0;

export function hb(
  sensorId: string,
  fromMs: number,
  toMs: number,
  state: PowerState,
  everyMin = HEARTBEAT_INTERVAL_MS / MINUTE_MS,
): EngineReading[] {
  if (everyMin <= 0) throw new RangeError("Heartbeat interval must be positive");
  const readings: EngineReading[] = [];
  for (let atMs = fromMs; atMs < toMs; atMs += everyMin * MINUTE_MS) {
    readings.push({ sensorId, kind: "heartbeat", state, atMs, seq: ++seq });
  }
  return readings;
}

export function change(sensorId: string, atMs: number, state: PowerState): EngineReading {
  return { sensorId, kind: "change", state, atMs, seq: ++seq };
}

export function pause(sensorId: string, atMs: number): EngineReading {
  return { sensorId, kind: "pause", state: null, atMs, seq: ++seq };
}

export function resume(sensorId: string, atMs: number, state: PowerState): EngineReading {
  return { sensorId, kind: "resume", state, atMs, seq: ++seq };
}
