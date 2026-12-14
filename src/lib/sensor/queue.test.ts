import { expect, test } from "vitest";
import { ReadingQueue } from "./queue";
import { memoryStore } from "./storage";

const reading = {
  kind: "change", state: "off", at: "2026-12-15T10:00:00Z",
  batteryLevel: 0.5, simulated: true,
} as const;

test("clientSeq keeps increasing across instances on the same store", () => {
  const store = memoryStore();
  expect(new ReadingQueue(store).push(reading).clientSeq).toBe(1);
  const queue = new ReadingQueue(store);
  expect(queue.push(reading).clientSeq).toBe(2);
  expect(queue.peek(2).map((r) => r.clientSeq)).toEqual([1, 2]);
  queue.ack(2);
  expect(new ReadingQueue(store).push(reading).clientSeq).toBe(3);
});

test("ack removes readings up to maxSeq", () => {
  const queue = new ReadingQueue(memoryStore());
  for (let i = 0; i < 3; i++) queue.push(reading);
  queue.ack(2);
  expect(queue.size()).toBe(1);
  expect(queue.peek(10)[0].clientSeq).toBe(3);
});

test("cap drops oldest", () => {
  const queue = new ReadingQueue(memoryStore(), 3);
  for (let i = 0; i < 5; i++) queue.push(reading);
  expect(queue.peek(10).map((r) => r.clientSeq)).toEqual([3, 4, 5]);
});
