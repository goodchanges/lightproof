import type { SupplyResult } from "@/lib/supply/types";
import { lagosClock } from "@/lib/time";

const statuses = {
  on: { label: "On", color: "text-[#87c7a5]" },
  off: { label: "Off", color: "text-[#cb8a7c]" },
  unknown: { label: "Unknown", color: "text-zinc-300" },
};

export function LiveStatus({ now }: { now: SupplyResult["now"] }) {
  const { label, color } = statuses[now.state];
  return (
    <section aria-label="Current supply" aria-live="polite" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 sm:shrink-0 sm:flex-col sm:items-end">
      <div className={`flex items-center gap-2.5 text-xl font-semibold tracking-tight ${color}`}>
        <span aria-hidden="true" className="mx-1 size-2.5 rounded-full bg-current ring-4 ring-current/10" />
        {label}
      </div>
      <p className="text-sm text-zinc-400 tabular-nums">
        {now.sinceMs !== null && <>since {lagosClock(now.sinceMs)} WAT · </>}
        {now.sensorsOnline} {now.sensorsOnline === 1 ? "sensor" : "sensors"} online
      </p>
    </section>
  );
}
