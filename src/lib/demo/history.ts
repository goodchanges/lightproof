import { HEARTBEAT_INTERVAL_MS, VERDICT_DAYS } from "@/lib/constants";
import type { EngineReading } from "@/lib/supply/types";
import { DAY_MS, lagosDayStartMs, MINUTE_MS } from "@/lib/time";
import type { PowerState } from "@/lib/types";

// Mulberry32 with an inclusive integer range.
function randomInt(seed: number) {
  return (min: number, max: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
    const fraction = ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    return min + Math.floor(fraction * (max - min + 1));
  };
}

export function generateDemoReadings(opts: {
  nowMs: number;
  sensorIds: string[];
  seed: number;
  endMs?: number;
}): EngineReading[] {
  const startMs = lagosDayStartMs(opts.nowMs) - VERDICT_DAYS * DAY_MS;
  const endMs = opts.endMs ?? opts.nowMs;
  const random = randomInt(opts.seed);
  const changes = opts.sensorIds.map(() => [] as number[]);

  // Nominal edges are on five-minute ticks. Rotate the offsets so the three
  // sensors see distinct edges, all within three minutes of the same event.
  function addEdge(atMs: number) {
    const sign = random(0, 1) ? 1 : -1;
    const first = random(0, 2);
    changes.forEach((times, i) => {
      const offset = 1 + ((first + i) % 3);
      times.push(atMs + sign * offset * MINUTE_MS);
    });
  }

  // Leave 30 minutes of light even after the latest possible edge.
  const lastEdge = Math.floor((endMs - 33 * MINUTE_MS) / HEARTBEAT_INTERVAL_MS)
    * HEARTBEAT_INTERVAL_MS;
  for (let day = startMs; day < endMs; day += DAY_MS) {
    const count = random(2, 3);
    const slot = DAY_MS / count;
    for (let i = 0; i < count; i++) {
      // 2 × 250–350 or 3 × 170–230 minutes leaves room for jitter inside 8–12 h.
      const duration = (count === 2 ? random(50, 70) : random(34, 46)) * HEARTBEAT_INTERVAL_MS;
      const latest = (slot - duration - 60 * MINUTE_MS) / HEARTBEAT_INTERVAL_MS;
      const off = day + i * slot + random(6, latest) * HEARTBEAT_INTERVAL_MS;
      const on = Math.min(off + duration, lastEdge);
      // A partial day may end mid-outage. Keep both edges or neither.
      if (on - off < 16 * MINUTE_MS) continue;
      addEdge(off);
      addEdge(on);
    }
  }

  const readings: EngineReading[] = [];
  opts.sensorIds.forEach((sensorId, i) => {
    let seq = 0;
    let state: PowerState = "on";
    let beat = startMs;
    for (const atMs of changes[i]) {
      while (beat < atMs) {
        readings.push({ sensorId, kind: "heartbeat", state, atMs: beat, seq: ++seq });
        beat += HEARTBEAT_INTERVAL_MS;
      }
      state = state === "on" ? "off" : "on";
      readings.push({ sensorId, kind: "change", state, atMs, seq: ++seq });
    }
    while (beat < endMs) {
      readings.push({ sensorId, kind: "heartbeat", state, atMs: beat, seq: ++seq });
      beat += HEARTBEAT_INTERVAL_MS;
    }
  });
  return readings.sort((a, b) => a.atMs - b.atMs);
}

export function toDemoReadingRow(reading: EngineReading) {
  return {
    sensor_id: reading.sensorId,
    kind: reading.kind,
    state: reading.state,
    at: new Date(reading.atMs).toISOString(),
    client_seq: reading.seq,
    simulated: true,
    battery_level: null,
  };
}
