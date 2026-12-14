export { lagosClock as formatClock } from "./time";

export function formatHours(h: number): string {
  return h.toFixed(1);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes} min`;

  const remainder = String(minutes % 60).padStart(2, "0");
  return `${hours} h ${remainder} min`;
}
