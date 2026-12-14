import { useEffect, useRef, useState } from "react";
import { HEARTBEAT_INTERVAL_MS, UPLOAD_INTERVAL_MS } from "@/lib/constants";
import { sensorDataStore, type SensorCredentials } from "./credentials";
import { SensorController } from "./controller";
import type { PowerSource } from "./power";
import { ReadingQueue } from "./queue";
import type { KeyValueStore } from "./storage";
import { createUploader } from "./uploader";
import { keepAwake } from "./wakeLock";

type Snapshot = ReturnType<SensorController["status"]> & {
  queued: number;
  lastUpload: number | null;
  battery: number | null;
  awake: boolean | null;
  warning: string | null;
};

export function useSensor(
  modeStore: KeyValueStore,
  power: PowerSource,
  credentials: SensorCredentials,
) {
  const [view, setView] = useState<Snapshot | null>(null);
  const [storageError, setStorageError] = useState(false);
  const controls = useRef<{ pause(): void; resume(): void; stop(): void } | null>(null);

  useEffect(() => {
    let stopped = false;
    let uploading = false;
    let unauthorized = false;
    let awake: boolean | null = null;
    let warning: string | null = null;
    let lastUpload: number | null = null;
    const abort = new AbortController();
    const cleanup: (() => void)[] = [];

    const store = sensorDataStore(modeStore, credentials.sensorId);
    const queue = new ReadingQueue(store);
    const upload = createUploader({
      queue,
      sensorId: credentials.sensorId,
      token: credentials.token,
      fetchImpl: (input, init) => fetch(input, { ...init, signal: abort.signal }),
    });
    const controller = new SensorController({
      store, queue, now: Date.now,
      power: {
        ...power,
        onChange: (notify) => power.onChange((charging) => record(() => {
          if (power.simulated) store.setItem("simCharging", String(charging));
          notify(charging);
          if (controller.status().paused) refresh();
        })),
      },
      onQueued(urgent) {
        refresh();
        if (urgent) void flush();
      },
    });

    function refresh() {
      if (stopped) return;
      setView({
        ...controller.status(),
        battery: power.level(),
        queued: queue.size(),
        lastUpload, awake, warning,
      });
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      abort.abort();
      controller.stop();
      for (const dispose of cleanup) dispose();
    }

    function failedStorage() {
      if (stopped) return;
      stop();
      setStorageError(true);
    }

    async function flush() {
      if (stopped || uploading || unauthorized) return;
      uploading = true;
      try {
        // Drain the backlog, including urgent events queued during the request.
        while (!stopped && queue.size()) {
          const result = await upload();
          if (stopped) return;
          if (result.status !== "ok") {
            unauthorized = result.status === "unauthorized";
            warning = unauthorized
              ? "Sensor authorization failed. Stop this sensor and register again."
              : result.status === "offline"
                ? "Offline. Readings are saved on this device."
                : "Upload failed. Saved readings will retry automatically.";
            break;
          }
          lastUpload = Date.now();
          store.setItem("lastUpload", String(lastUpload));
          warning = result.rejected ? `${result.rejected} readings were rejected.` : null;
          refresh();
        }
        refresh();
      } catch {
        failedStorage();
      } finally {
        uploading = false;
      }
    }

    function record(action: () => void) {
      if (stopped) return;
      try { action(); } catch { failedStorage(); }
    }

    // Skip the discarded mount in development Strict Mode.
    queueMicrotask(() => {
      if (stopped) return;
      record(() => {
        const saved = store.getItem("lastUpload");
        lastUpload = saved === null ? null : Number(saved);
        controller.start();
        cleanup.push(keepAwake((held) => {
          awake = held;
          refresh();
        }));
        const heartbeat = setInterval(() => record(() => controller.tick()), HEARTBEAT_INTERVAL_MS);
        const uploads = setInterval(flush, UPLOAD_INTERVAL_MS);
        window.addEventListener("online", flush);
        cleanup.push(() => {
          clearInterval(heartbeat);
          clearInterval(uploads);
          window.removeEventListener("online", flush);
        });
        controls.current = {
          pause: () => record(() => controller.pause()),
          resume: () => record(() => controller.resume()),
          stop,
        };
        refresh();
        void flush();
      });
    });
    return stop;
  }, [credentials, power, modeStore]);

  return {
    view, storageError,
    pause: () => controls.current?.pause(),
    resume: () => controls.current?.resume(),
    stop: () => controls.current?.stop(),
  };
}
