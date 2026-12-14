import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { SENSOR_TOKEN_BYTES } from "@/lib/constants";

export function newSensorToken(): string {
  return randomBytes(SENSOR_TOKEN_BYTES).toString("base64url");
}

export function hashToken(t: string): string {
  return createHash("sha256").update(t).digest("hex");
}

export function tokenMatches(t: string, hash: string): boolean {
  const actual = Buffer.from(hashToken(t));
  const expected = Buffer.from(hash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
