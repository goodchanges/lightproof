import type { DiscoCode } from "./discos";
import type { Band } from "./types";

export const MINUTE_MS = 60_000;
export const DAY_MS = 24 * 60 * MINUTE_MS;
export const LAGOS_OFFSET_MS = 60 * MINUTE_MS;

export const BAND_MINIMUM_HOURS: Record<Band, number> = {
  A: 20,
  B: 16,
  C: 12,
  D: 8,
  E: 4,
};

export const STALE_AFTER_MS = 15 * MINUTE_MS;
export const HEARTBEAT_INTERVAL_MS = 5 * MINUTE_MS;
export const UPLOAD_INTERVAL_MS = MINUTE_MS;
export const QUEUE_MAX = 5_000;
export const BATCH_MAX = 500;
export const FUTURE_TOLERANCE_MS = 5 * MINUTE_MS;

export const MIN_OFF_MINUTES = 2;
export const MIN_DAY_COVERAGE = 0.8;
export const MIN_SUFFICIENT_DAYS = 3;
export const VERDICT_DAYS = 7;
export const REPORT_COOLDOWN_MS = 10 * MINUTE_MS;
export const NEIGHBOUR_WINDOW_MS = 15 * MINUTE_MS;

export const BATTERY_LEVEL_MIN = 0;
export const BATTERY_LEVEL_MAX = 1;
export const FEEDER_NAME_MIN_LENGTH = 2;
export const FEEDER_NAME_MAX_LENGTH = 80;
export const FEEDER_SEARCH_LIMIT = 10;
export const FEEDER_SLUG_SUFFIX_LENGTH = 4;
export const SENSOR_TOKEN_BYTES = 32;

export const DEMO_FEEDER_SLUG = "demo";
export const DEMO_FEEDER_NAME = "DEMO — LightProof test feeder";
export const DEMO_FEEDER_DISCO = "OTHER" satisfies DiscoCode;
export const DEMO_FEEDER_BAND = "A" satisfies Band;
export const DEMO_BANNER = "Demo data — not a real feeder";
