import type { PowerState, ReadingKind } from "@/lib/types";

export interface EngineReading {
  sensorId: string;
  kind: ReadingKind;
  state: PowerState | null;
  atMs: number;
  seq: number;
}

export type MinuteState = "on" | "off" | "unknown";

export interface DayStats {
  date: string;
  partial: boolean;
  minutes: MinuteState[];
  coveredMinutes: number;
  onMinutes: number;
  singleSensorMinutes: number;
  coverage: number;
  measuredHours: number | null;
  sufficient: boolean;
}

export interface Verdict {
  kind: "broken" | "kept" | "insufficient";
  averageHours: number | null;
  sufficientDays: number;
  bandMinimum: number;
}

export interface Outage {
  startMs: number;
  endMs: number | null;
  startUncertain: boolean;
  endUncertain: boolean;
  durationMinutes: number;
}

export interface SupplyResult {
  days: DayStats[];
  today: DayStats;
  verdict: Verdict;
  outages: Outage[];
  now: { state: MinuteState; sinceMs: number | null; sensorsOnline: number };
  confidence: { sensorCount: number; coverage: number; mostlySingleSensor: boolean };
  quietWhileOff: { sensorId: string; atMs: number }[];
}
