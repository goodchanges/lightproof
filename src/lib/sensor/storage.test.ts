import { expect, test } from "vitest";
import { clearCredentials, loadCredentials, saveCredentials, sensorDataStore } from "./credentials";
import { ReadingQueue } from "./queue";
import { memoryStore, prefixedStore } from "./storage";

test("modes use separate storage", () => {
  const base = memoryStore();
  const real = prefixedStore(base, "lp.real.");
  const demo = prefixedStore(base, "lp.demo.");
  const a = new ReadingQueue(real);
  const b = new ReadingQueue(demo);
  const reading = {
    kind: "heartbeat", state: "on", at: "2026-12-15T10:00:00Z",
    batteryLevel: 0.7, simulated: false,
  } as const;

  expect(a.push(reading).clientSeq).toBe(1);
  expect(b.push({ ...reading, simulated: true }).clientSeq).toBe(1);
  expect([a.size(), b.size()]).toEqual([1, 1]);
  expect(a.peek(1)[0].simulated).toBe(false);
  expect(b.peek(1)[0].simulated).toBe(true);

  demo.setItem("paused", "true");
  expect(base.getItem("lp.demo.paused")).toBe("true");
  expect(real.getItem("paused")).toBeNull();
  b.ack(1);
  expect(new ReadingQueue(real).size()).toBe(1);
});

test("a stopped sensor cannot clear a replacement sensor's readings or credentials", () => {
  const mode = prefixedStore(memoryStore(), "lp.real.");
  const original = "d55e07a8-0c92-4d32-a500-829f1d723a52";
  const replacement = "7d59d779-0ab4-4d79-ac71-b0065b8987b1";
  const old = new ReadingQueue(sensorDataStore(mode, original));
  const next = new ReadingQueue(sensorDataStore(mode, replacement));
  const reading = {
    kind: "heartbeat", state: "on", at: "2026-12-15T10:00:00Z",
    batteryLevel: 0.7, simulated: false,
  } as const;
  old.push(reading);
  saveCredentials(mode, {
    sensorId: replacement, token: "fixture", feederSlug: "ie-ikoyi",
    feederName: "Ikoyi", band: "A", isDemo: false,
  });
  next.push(reading);
  clearCredentials(mode, original);
  old.ack(1);
  expect(old.size()).toBe(0);
  expect(next.size()).toBe(1);
  expect(loadCredentials(mode, "real")?.sensorId).toBe(replacement);
  clearCredentials(mode, replacement);
  expect(next.size()).toBe(0);
  expect(loadCredentials(mode, "real")).toBeNull();
});
