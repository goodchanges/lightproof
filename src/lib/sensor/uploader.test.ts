import { expect, test, vi } from "vitest";
import { BATCH_MAX } from "@/lib/constants";
import { ReadingQueue } from "./queue";
import { memoryStore } from "./storage";
import { createUploader } from "./uploader";

const sensorId = "509ba329-db50-4663-963e-f317734dab20";
const reading = {
  kind: "heartbeat", state: "on", at: "2026-12-15T10:00:00Z",
  batteryLevel: null, simulated: true,
} as const;

function setup(fetchImpl: typeof fetch, count = 1) {
  const queue = new ReadingQueue(memoryStore());
  for (let i = 0; i < count; i++) queue.push(reading);
  const upload = createUploader({ queue, sensorId, token: "fixture", fetchImpl });
  return { queue, upload };
}

function success(accepted: number) {
  return Response.json({ accepted, duplicates: 0, rejected: 0 });
}

test("2xx acks exactly what was sent", async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(success(3))
    .mockResolvedValueOnce(success(BATCH_MAX));
  const { queue, upload } = setup(fetchImpl, 3);
  const expected = queue.peek(3);
  expect(await upload()).toEqual({ status: "ok", accepted: 3, duplicates: 0, rejected: 0 });
  expect(queue.size()).toBe(0);
  const [url, init] = fetchImpl.mock.calls[0];
  expect(url).toBe("/api/readings");
  expect(init?.method).toBe("POST");
  expect(new Headers(init?.headers).get("authorization")).toBe("Bearer fixture");
  expect(JSON.parse(String(init?.body))).toEqual({ sensorId, readings: expected });
  for (let i = 0; i < 600; i++) queue.push(reading);
  await upload();
  expect(JSON.parse(String(fetchImpl.mock.calls[1][1]?.body)).readings).toHaveLength(BATCH_MAX);
  expect(queue.size()).toBe(100);
});

test("network error keeps readings", async () => {
  const { queue, upload } = setup(async () => { throw new TypeError("offline"); });
  expect(await upload()).toEqual({ status: "offline" });
  expect(queue.size()).toBe(1);
});

test("500 keeps readings", async () => {
  const { queue, upload } = setup(async () => new Response(null, { status: 500 }));
  expect(await upload()).toEqual({ status: "error", code: 500 });
  expect(queue.size()).toBe(1);
});

test("401 reports unauthorized", async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 }));
  const { queue, upload } = setup(fetchImpl);
  expect(await upload()).toEqual({ status: "unauthorized" });
  expect(await upload()).toEqual({ status: "unauthorized" });
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(queue.size()).toBe(1);
});

test("second call while first in flight does not double-send", async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(success(1));
  const { queue, upload } = setup(fetchImpl);
  const first = upload();
  const second = upload();
  queue.push(reading);
  await Promise.all([first, second]);
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(queue.peek(1)[0].clientSeq).toBe(2);
});

test("the full sent batch is acknowledged even with duplicates and rejections", async () => {
  const counts = { accepted: 1, duplicates: 1, rejected: 1 };
  const { queue, upload } = setup(async () => Response.json(counts), 3);
  expect(await upload()).toEqual({ status: "ok", ...counts });
  expect(queue.size()).toBe(0);
});

test("an empty queue makes no request", async () => {
  const fetchImpl = vi.fn<typeof fetch>();
  const { upload } = setup(fetchImpl, 0);
  await upload();
  expect(fetchImpl).not.toHaveBeenCalled();
});
