import "server-only";
import { expect, test } from "vitest";
import { hashToken, newSensorToken, tokenMatches } from "./tokens";

test("a token matches its SHA-256 hash", () => {
  const token = newSensorToken();
  expect(tokenMatches(token, hashToken(token))).toBe(true);
});

test("a modified token does not match", () => {
  const token = newSensorToken();
  expect(tokenMatches(token + "x", hashToken(token))).toBe(false);
  expect(tokenMatches(token, "invalid")).toBe(false);
});

test("new tokens are distinct and use unpadded base64url", () => {
  const token = newSensorToken();
  expect(token === newSensorToken()).toBe(false);
  expect(/^[A-Za-z0-9_-]{43}$/.test(token)).toBe(true);
  expect(/^[a-f0-9]{64}$/.test(hashToken(token))).toBe(true);
});
