import type { ReadingKind } from "@/lib/types";
import type { PowerSource } from "./power";
import type { ReadingQueue } from "./queue";
import type { KeyValueStore } from "./storage";

type Dependencies = {
  power: PowerSource;
  queue: ReadingQueue;
  store: KeyValueStore;
  now: () => number;
  onQueued: (urgent: boolean) => void;
};

export class SensorController {
  private unsubscribe?: () => void;
  private paused: boolean;
  private sinceMs: number | null;

  constructor(private deps: Dependencies) {
    this.paused = deps.store.getItem("paused") === "true";
    const saved = deps.store.getItem("sinceMs");
    this.sinceMs = saved === null ? null : Number(saved);
  }

  start(): void {
    if (this.unsubscribe) return;
    this.unsubscribe = this.deps.power.onChange(() => {
      if (!this.paused) this.record("change");
    });
    this.tick();
  }

  tick(): void {
    if (this.unsubscribe && !this.paused) this.record("heartbeat");
  }

  pause(): void {
    if (this.unsubscribe && !this.paused) this.record("pause");
  }

  resume(): void {
    if (this.unsubscribe && this.paused) this.record("resume");
  }

  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  status(): { paused: boolean; charging: boolean; sinceMs: number | null } {
    return {
      paused: this.paused,
      charging: this.deps.power.isCharging(),
      sinceMs: this.sinceMs,
    };
  }

  private record(kind: ReadingKind) {
    const { power, now, queue, store, onQueued } = this.deps;
    const at = now();
    const state = kind === "pause" ? null : power.isCharging() ? "on" : "off";
    queue.push({
      kind, state, at: new Date(at).toISOString(),
      batteryLevel: power.level(), simulated: power.simulated,
    });

    if (kind === "pause" || kind === "resume") {
      this.paused = kind === "pause";
      store.setItem("paused", String(this.paused));
    }
    // A reload can reveal a different state without observing the transition.
    if (kind !== "heartbeat" || this.sinceMs === null || store.getItem("state") !== state) {
      this.sinceMs = at;
      store.setItem("sinceMs", String(at));
      store.setItem("state", state ?? "paused");
    }
    onQueued(kind !== "heartbeat");
  }
}
