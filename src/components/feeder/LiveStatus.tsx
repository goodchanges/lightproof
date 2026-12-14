import type { SupplyResult } from "@/lib/supply/types";
import { lagosClock } from "@/lib/time";
import { StatusBoard } from "./StatusBoard";

const labels = {
  on: "Light on",
  off: "Light gone",
  unknown: "Unknown",
};

export function LiveStatus({ now }: { now: SupplyResult["now"] }) {
  const label = labels[now.state];
  return (
    <section aria-label="Current supply" aria-live="polite" className="flex flex-col items-start gap-1 sm:shrink-0 sm:items-end">
      <StatusBoard state={now.state} />
      <span className="sr-only print:not-sr-only">{label}</span>
      <p className="text-sm text-zinc-400 tabular-nums">
        {now.sinceMs !== null && <>since {lagosClock(now.sinceMs)} WAT · </>}
        {now.sensorsOnline} {now.sensorsOnline === 1 ? "sensor" : "sensors"} online
      </p>
    </section>
  );
}
