import { BATCH_MAX } from "@/lib/constants";
import type { ReadingQueue } from "./queue";

type Counts = { accepted: number; duplicates: number; rejected: number };
export type UploadResult =
  | ({ status: "ok" } & Counts)
  | { status: "offline" }
  | { status: "unauthorized" }
  | { status: "error"; code: number };

type Dependencies = {
  queue: ReadingQueue;
  sensorId: string;
  token: string;
  fetchImpl: typeof fetch;
};

export function createUploader({
  queue, sensorId, token, fetchImpl,
}: Dependencies): () => Promise<UploadResult> {
  let pending: Promise<UploadResult> | undefined;
  let unauthorized = false;

  async function send(): Promise<UploadResult> {
    if (unauthorized) return { status: "unauthorized" };
    const readings = queue.peek(BATCH_MAX);
    const last = readings.at(-1);
    if (!last) return { status: "ok", accepted: 0, duplicates: 0, rejected: 0 };

    let response: Response;
    try {
      response = await fetchImpl("/api/readings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sensorId, readings }),
      });
    } catch {
      return { status: "offline" };
    }

    if (response.status === 401) {
      unauthorized = true;
      return { status: "unauthorized" };
    }
    if (!response.ok) return { status: "error", code: response.status };

    const counts: Counts | null = await response.json().catch(() => null);
    queue.ack(last.clientSeq);
    return {
      status: "ok",
      accepted: counts?.accepted ?? 0,
      duplicates: counts?.duplicates ?? 0,
      rejected: counts?.rejected ?? 0,
    };
  }

  return () => {
    pending ??= send().finally(() => { pending = undefined; });
    return pending;
  };
}
