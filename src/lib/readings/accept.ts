import { FUTURE_TOLERANCE_MS } from "@/lib/constants";
import { ReadingInputSchema, type ReadingInput } from "./schema";

type Rejection = {
  index: number;
  reason: "invalid" | "future" | "too_old" | "simulated_not_allowed";
};

export function classifyReadings(
  raw: unknown[],
  ctx: { nowMs: number; sensorCreatedMs: number; feederIsDemo: boolean },
): { accepted: ReadingInput[]; rejected: Rejection[] } {
  const accepted: ReadingInput[] = [];
  const rejected: Rejection[] = [];
  const earliest = ctx.sensorCreatedMs - FUTURE_TOLERANCE_MS;
  const latest = ctx.nowMs + FUTURE_TOLERANCE_MS;

  for (const [index, item] of raw.entries()) {
    const parsed = ReadingInputSchema.safeParse(item);
    if (!parsed.success) {
      rejected.push({ index, reason: "invalid" });
      continue;
    }

    const reading = parsed.data;
    const at = Date.parse(reading.at);
    if (at > latest) {
      rejected.push({ index, reason: "future" });
    } else if (at < earliest) {
      rejected.push({ index, reason: "too_old" });
    } else if (reading.simulated && !ctx.feederIsDemo) {
      rejected.push({ index, reason: "simulated_not_allowed" });
    } else {
      accepted.push(reading);
    }
  }

  return { accepted, rejected };
}
