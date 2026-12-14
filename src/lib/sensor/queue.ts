import { QUEUE_MAX } from "@/lib/constants";
import type { ReadingInput } from "@/lib/readings/schema";
import type { KeyValueStore } from "./storage";

type Snapshot = { lastSeq: number; readings: ReadingInput[] };

export class ReadingQueue {
  constructor(private store: KeyValueStore, private max = QUEUE_MAX) {}

  // One localStorage write commits the counter and its reading together.
  private read(): Snapshot {
    const saved = this.store.getItem("queue");
    return saved ? JSON.parse(saved) : { lastSeq: 0, readings: [] };
  }

  push(r: Omit<ReadingInput, "clientSeq">): ReadingInput {
    const snapshot = this.read();
    const reading = { ...r, clientSeq: ++snapshot.lastSeq };
    snapshot.readings.push(reading);
    if (snapshot.readings.length > this.max) {
      snapshot.readings = snapshot.readings.slice(-this.max);
    }
    this.store.setItem("queue", JSON.stringify(snapshot));
    return reading;
  }

  peek(n: number): ReadingInput[] {
    return this.read().readings.slice(0, n);
  }

  ack(maxSeq: number): void {
    const snapshot = this.read();
    if (!snapshot.readings.length) return;
    snapshot.readings = snapshot.readings.filter((r) => r.clientSeq > maxSeq);
    this.store.setItem("queue", JSON.stringify(snapshot));
  }

  size(): number {
    return this.read().readings.length;
  }
}
