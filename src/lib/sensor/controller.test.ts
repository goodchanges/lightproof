import { expect, test, vi } from "vitest";
import { HEARTBEAT_INTERVAL_MS } from "@/lib/constants";
import { SensorController } from "./controller";
import { simulatedPowerSource } from "./power";
import { ReadingQueue } from "./queue";
import { memoryStore } from "./storage";

function setup() {
  let t = Date.parse("2026-12-15T10:00:00Z");
  const store = memoryStore();
  const queue = new ReadingQueue(store);
  const power = simulatedPowerSource();
  const onQueued = vi.fn();
  const deps = { power, queue, store, now: () => t, onQueued };
  const controller = new SensorController(deps);
  controller.start();
  return {
    ...deps, controller,
    last: () => queue.peek(queue.size()).at(-1),
    advance: () => (t += HEARTBEAT_INTERVAL_MS),
    reload() {
      controller.stop();
      const next = new SensorController({ ...deps, queue: new ReadingQueue(store) });
      next.start();
      return next;
    },
  };
}

test("start logs heartbeat not change", () => {
  const s = setup();
  expect(s.queue.peek(2)).toEqual([{
    clientSeq: 1, kind: "heartbeat", state: "on", simulated: true,
    at: new Date(s.now()).toISOString(), batteryLevel: s.power.level(),
  }]);
  expect(s.onQueued).toHaveBeenCalledWith(false);
});

test("power change logs change and is urgent", () => {
  const s = setup();
  const changed = s.advance();
  s.power.set(false);
  expect(s.last()).toMatchObject({ kind: "change", state: "off" });
  expect(s.onQueued).toHaveBeenLastCalledWith(true);
  s.advance();
  s.controller.tick();
  expect(s.last()).toMatchObject({ kind: "heartbeat", state: "off" });
  expect(s.controller.status().sinceMs).toBe(changed);
});

test("paused ignores power changes", () => {
  const s = setup();
  s.controller.pause();
  const size = s.queue.size();
  s.power.set(false);
  s.controller.tick();
  expect(s.queue.size()).toBe(size);
  expect(s.last()).toMatchObject({ kind: "pause", state: null });
  expect(s.onQueued).toHaveBeenLastCalledWith(true);
  expect(s.controller.status().charging).toBe(false);
});

test("resume logs current state", () => {
  const s = setup();
  s.controller.pause();
  s.power.set(false);
  const resumed = s.advance();
  s.controller.resume();
  expect(s.last()).toMatchObject({ kind: "resume", state: "off" });
  expect(s.controller.status()).toEqual({ paused: false, charging: false, sinceMs: resumed });
  expect(s.onQueued).toHaveBeenLastCalledWith(true);
});

test("paused survives reload", () => {
  const s = setup();
  const pausedAt = s.advance();
  s.controller.pause();
  const size = s.queue.size();
  s.advance();
  const next = s.reload();
  expect(next.status()).toMatchObject({ paused: true, sinceMs: pausedAt });
  next.tick();
  expect(s.queue.size()).toBe(size);
});

test("simulated flag is set from the power source", () => {
  const s = setup();
  s.power.set(false);
  s.controller.pause();
  s.controller.resume();
  expect(s.queue.peek(4).map((r) => r.simulated)).toEqual([true, true, true, true]);
});

test("reloading mid-outage records an off heartbeat and preserves the change time", () => {
  const s = setup();
  const outage = s.advance();
  s.power.set(false);
  s.advance();
  const next = s.reload();
  expect(s.last()).toMatchObject({ kind: "heartbeat", state: "off" });
  expect(next.status().sinceMs).toBe(outage);
  expect(s.queue.size()).toBe(3);
});

test("stopped controllers no longer record or respond to power changes", () => {
  const s = setup();
  s.controller.stop();
  s.power.set(false);
  s.controller.tick();
  expect(s.queue.size()).toBe(1);
});
