import { BAND_MINIMUM_HOURS } from "@/lib/bands";
import {
  MIN_DAY_COVERAGE,
  MIN_OFF_MINUTES,
  MIN_SUFFICIENT_DAYS,
  STALE_AFTER_MS,
  VERDICT_DAYS,
} from "@/lib/constants";
import { DAY_MS, lagosDateString, lagosDayStartMs, MINUTE_MS } from "@/lib/time";
import type { Band } from "@/lib/types";
import type { DayStats, EngineReading, MinuteState, Outage, SupplyResult, Verdict } from "./types";

const MINUTES_PER_DAY = DAY_MS / MINUTE_MS;
const HOURS_PER_DAY = MINUTES_PER_DAY / 60;
const COMPLETE_MINUTES = VERDICT_DAYS * MINUTES_PER_DAY;

// On contributes +1, off contributes -1. A zero balance is a tie or no data.
const weight = { on: 1, off: -1, unknown: 0 };
type Votes = {
  balance: number;
  known: number;
  changes?: { atMs: number; delta: number }[];
};

function majority(balance: number): MinuteState {
  return balance > 0 ? "on" : balance < 0 ? "off" : "unknown";
}

function filterBlips(states: MinuteState[]) {
  // The final sample is the live instant, not another minute of history.
  const minuteCount = states.length - 1;
  for (let i = 0; i < minuteCount; i++) {
    if (states[i] !== "off") continue;
    const start = i;
    while (i < minuteCount && states[i] === "off") i++;
    if (
      i - start < MIN_OFF_MINUTES &&
      states[start - 1] === "on" &&
      i < minuteCount && states[i] === "on"
    ) {
      states.fill("on", start, i);
    }
  }
}

function addSensor(
  readings: EngineReading[],
  startMs: number,
  nowMs: number,
  votes: Votes[],
  quietWhileOff: SupplyResult["quietWhileOff"],
) {
  readings.sort((a, b) => a.atMs - b.atMs || a.seq - b.seq);
  const states: MinuteState[] = [];
  const changedAt: number[] = [];
  let next = 0;
  let latest: EngineReading | undefined;
  let since = startMs;

  for (let i = 0; i < votes.length; i++) {
    const t = i === votes.length - 1 ? nowMs : startMs + i * MINUTE_MS;
    while (next < readings.length && readings[next].atMs <= t) {
      const reading = readings[next++];
      // At a shared timestamp only the highest sequence takes effect.
      if (readings[next]?.atMs === reading.atMs) continue;
      if (!latest || latest.state !== reading.state || reading.atMs - latest.atMs > STALE_AFTER_MS) {
        since = reading.atMs;
      }
      latest = reading;
    }

    let state: MinuteState = "unknown";
    if (latest && latest.kind !== "pause") {
      if (t - latest.atMs <= STALE_AFTER_MS) {
        state = latest.state ?? "unknown";
      } else {
        // The reading is still fresh at the exact cutoff.
        since = latest.atMs + STALE_AFTER_MS + 1;
        if (states[i - 1] === "off") {
          quietWhileOff.push({ sensorId: latest.sensorId, atMs: latest.atMs });
        }
      }
    }
    states.push(state);
    changedAt.push(since);
  }

  filterBlips(states);
  for (let i = 0; i < states.length; i++) {
    const state = states[i];
    const tally = votes[i];
    tally.balance += weight[state];
    if (state !== "unknown") tally.known++;
    if (i > 0 && state !== states[i - 1]) {
      const delta = weight[state] - weight[states[i - 1]];
      (tally.changes ??= []).push({ atMs: changedAt[i], delta });
    }
  }
}

function liveStatus(votes: Votes[], startMs: number): SupplyResult["now"] {
  const live = votes[votes.length - 1];
  const state = majority(live.balance);
  let first = votes.length - 1;
  while (first > 0 && majority(votes[first - 1].balance) === state) first--;

  // Resolve the transition inside the first sample of this run. Several
  // sensors can change in one minute, and a later heartbeat must not reset it.
  let sinceMs = first === 0 && state !== "unknown" ? startMs : null;
  if (first > 0) {
    let balance = votes[first - 1].balance;
    const changes = votes[first].changes ?? [];
    changes.sort((a, b) => a.atMs - b.atMs);
    for (let i = 0; i < changes.length; i++) {
      const { atMs, delta } = changes[i];
      balance += delta;
      if (changes[i + 1]?.atMs === atMs) continue;
      if (majority(balance) === state) sinceMs ??= atMs;
      else sinceMs = null;
    }
  }
  return { state, sinceMs, sensorsOnline: live.known };
}

function dayStats(
  startMs: number,
  index: number,
  elapsed: number,
  states: MinuteState[],
  votes: Votes[],
): DayStats {
  const offset = index * MINUTES_PER_DAY;
  const partial = index === VERDICT_DAYS;
  const length = partial ? elapsed : MINUTES_PER_DAY;
  const minutes = Array<MinuteState>(MINUTES_PER_DAY).fill("unknown");
  let coveredMinutes = 0;
  let onMinutes = 0;
  let singleSensorMinutes = 0;

  for (let i = 0; i < length; i++) {
    const state = states[offset + i];
    minutes[i] = state;
    if (state === "unknown") continue;
    coveredMinutes++;
    if (state === "on") onMinutes++;
    if (votes[offset + i].known === 1) singleSensorMinutes++;
  }

  const coverage = length ? coveredMinutes / length : 0;
  const measuredHours = coverage >= MIN_DAY_COVERAGE
    ? HOURS_PER_DAY * onMinutes / coveredMinutes
    : null;
  return {
    date: lagosDateString(startMs + index * DAY_MS),
    partial, minutes, coveredMinutes, onMinutes, singleSensorMinutes, coverage, measuredHours,
    sufficient: !partial && measuredHours !== null,
  };
}

function verdictFor(days: DayStats[], band: Band): Verdict {
  const bandMinimum = BAND_MINIMUM_HOURS[band];
  const sufficient = days.filter((day) => day.sufficient);
  const sufficientDays = sufficient.length;
  if (sufficientDays < MIN_SUFFICIENT_DAYS) {
    return { kind: "insufficient", averageHours: null, sufficientDays, bandMinimum };
  }
  // Add each day's hours as a fraction so a mathematically exact promise
  // cannot fall below its threshold through floating-point addition.
  let numerator = BigInt(0);
  let denominator = BigInt(1);
  for (const day of sufficient) {
    const covered = BigInt(day.coveredMinutes);
    numerator = numerator * covered + BigInt(HOURS_PER_DAY * day.onMinutes) * denominator;
    denominator *= covered;
  }
  denominator *= BigInt(sufficientDays);
  const averageHours = Number(numerator / denominator) + Number(numerator % denominator) / Number(denominator);
  return {
    kind: numerator < BigInt(bandMinimum) * denominator ? "broken" : "kept",
    averageHours, sufficientDays, bandMinimum,
  };
}

function findOutages(states: MinuteState[], startMs: number): Outage[] {
  const outages: Outage[] = [];
  let i = 0;
  while (i < states.length) {
    if (states[i] !== "off") {
      i++;
      continue;
    }
    const start = i;
    while (i < states.length && states[i] === "off") i++;
    outages.push({
      startMs: startMs + start * MINUTE_MS,
      endMs: i === states.length ? null : startMs + i * MINUTE_MS,
      startUncertain: start === 0 || states[start - 1] === "unknown",
      endUncertain: states[i] === "unknown",
      durationMinutes: i - start,
    });
  }
  return outages;
}

export function computeSupply(input: {
  readings: EngineReading[];
  band: Band;
  nowMs: number;
}): SupplyResult {
  const { readings, band, nowMs } = input;
  const todayStart = lagosDayStartMs(nowMs);
  const startMs = todayStart - VERDICT_DAYS * DAY_MS;
  const elapsed = Math.floor((nowMs - todayStart) / MINUTE_MS);
  const length = COMPLETE_MINUTES + elapsed;
  const groups = new Map<string, EngineReading[]>();
  const reporters = new Set<string>();
  for (const reading of readings) {
    if (reading.atMs < startMs - STALE_AFTER_MS || reading.atMs > nowMs) continue;
    const { sensorId, atMs } = reading;
    const group = groups.get(sensorId);
    if (group) group.push(reading);
    else groups.set(sensorId, [reading]);
    if (atMs >= startMs && atMs < todayStart) reporters.add(sensorId);
  }

  // Two extra samples: this minute's start (the last blip's right neighbour)
  // and the precise live instant. Neither contributes elapsed time.
  const votes: Votes[] = Array.from({ length: length + 2 }, () => ({ balance: 0, known: 0 }));
  const quietWhileOff: SupplyResult["quietWhileOff"] = [];
  for (const group of groups.values()) {
    addSensor(group, startMs, nowMs, votes, quietWhileOff);
  }
  quietWhileOff.sort((a, b) => a.atMs - b.atMs || a.sensorId.localeCompare(b.sensorId));

  const states = votes.slice(0, length).map((vote) => majority(vote.balance));
  const days = Array.from({ length: VERDICT_DAYS }, (_, i) =>
    dayStats(startMs, i, elapsed, states, votes),
  );
  const covered = days.reduce((sum, day) => sum + day.coveredMinutes, 0);
  const single = days.reduce((sum, day) => sum + day.singleSensorMinutes, 0);
  return {
    days,
    today: dayStats(startMs, VERDICT_DAYS, elapsed, states, votes),
    verdict: verdictFor(days, band),
    outages: findOutages(states, startMs),
    now: liveStatus(votes, startMs),
    confidence: {
      sensorCount: reporters.size,
      coverage: covered / COMPLETE_MINUTES,
      mostlySingleSensor: single > covered / 2,
    },
    quietWhileOff,
  };
}
