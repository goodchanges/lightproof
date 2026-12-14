import { DAY_MS, LAGOS_OFFSET_MS } from "./constants";

export { DAY_MS, LAGOS_OFFSET_MS, MINUTE_MS } from "./constants";

export function lagosDayStartMs(ms: number): number {
  const day = Math.floor((ms + LAGOS_OFFSET_MS) / DAY_MS);
  return day * DAY_MS - LAGOS_OFFSET_MS;
}

export function lagosDateString(ms: number): string {
  return new Date(ms + LAGOS_OFFSET_MS).toISOString().slice(0, 10);
}

export function lagosClock(ms: number): string {
  return new Date(ms + LAGOS_OFFSET_MS).toISOString().slice(11, 16);
}

export function lagosMs(date: string, clock: string): number {
  return Date.parse(`${date}T${clock}Z`) - LAGOS_OFFSET_MS;
}
