import type { NeighbourReport } from "@/lib/supply/reports";
import type { DayStats, MinuteState } from "@/lib/supply/types";
import { DAY_MS, lagosClock, lagosDayStartMs, MINUTE_MS } from "@/lib/time";

const fills = {
  on: "bg-[#87c7a5]",
  off: "bg-[#cb8a7c]",
  unknown: "bg-zinc-700 bg-[repeating-linear-gradient(135deg,transparent_0_5px,#ffffff17_5px_6px)]",
};
const quietMessage = "Sensor went quiet while light was off (likely battery)";

function runs(minutes: MinuteState[], elapsed: number) {
  const segments = [];
  for (let start = 0; start < elapsed;) {
    const state = minutes[start];
    let end = start + 1;
    while (end < elapsed && minutes[end] === state) end++;
    segments.push({ start, end, state });
    start = end;
  }
  return segments;
}

type MarkerProps = {
  label: string;
  position: number;
  kind: "quiet" | "on" | "off";
};

const markerStyles = {
  quiet: "-top-5 text-amber-200",
  off: "-top-1 text-[#cb8a7c]",
  on: "top-2 text-[#87c7a5]",
};

function Marker({ label, position, kind }: MarkerProps) {
  return (
    <div className="group">
      <span
        role="img" tabIndex={0} aria-label={label} title={label}
        className={`absolute grid size-11 -translate-x-1/2 cursor-help place-items-center rounded-md focus:z-10 ${markerStyles[kind]}`}
        style={{ left: `${position * 100}%` }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d={kind === "on" ? "M1 12h12L7 1z" : "M1 2h12L7 13z"}
            fill="currentColor" stroke="#18181b"
          />
        </svg>
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full z-10 mx-auto mb-2 hidden max-w-60 rounded-lg bg-zinc-100 p-2 text-center text-xs text-zinc-950 group-hover:block group-focus-within:block">
        {label}
      </span>
    </div>
  );
}

type StripProps = {
  label: string;
  day: DayStats;
  startMs: number;
  elapsed: number;
  quietTimes: number[];
  reports: NeighbourReport[];
};

function Strip({ label, day, startMs, elapsed, quietTimes, reports }: StripProps) {
  const segments = runs(day.minutes, elapsed);
  const markers = quietTimes.filter((ms) => ms >= startMs && ms < startMs + DAY_MS);

  return (
    <div>
      <p className="mb-2 text-sm text-zinc-300">{label}</p>
      <div className="relative">
        <div className="flex h-7 overflow-hidden rounded-md bg-zinc-950 ring-1 ring-zinc-800">
          {segments.map(({ start, end, state }) => {
            const time = (minute: number) => minute === day.minutes.length
              ? "24:00" : lagosClock(startMs + minute * MINUTE_MS);
            const description = `${time(start)}–${time(end)} · ${state}`;
            return (
              <span
                key={start} className={fills[state]} title={description}
                style={{ width: `${((end - start) / day.minutes.length) * 100}%` }}
              >
                <span className="sr-only">{description}</span>
              </span>
            );
          })}
        </div>
        {markers.map((ms) => (
          <Marker key={ms} label={quietMessage} kind="quiet" position={(ms - startMs) / DAY_MS} />
        ))}
        {reports.map(({ state, atMs }, i) => (
          <Marker
            key={`${atMs}-${state}-${i}`}
            label={`Neighbour reported light ${state} at ${lagosClock(atMs)} WAT`}
            kind={state} position={(atMs - startMs) / DAY_MS}
          />
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-3 h-4 font-mono text-xs text-zinc-400">
        {[0, 6, 12, 18, 24].map((hour) => (
          <span
            key={hour} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: `${(hour / 24) * 100}%` }}
          >{hour}</span>
        ))}
      </div>
    </div>
  );
}

type Props = {
  today: DayStats;
  yesterday: DayStats;
  nowMs: number;
  quietTimes: number[];
  reports: NeighbourReport[];
};

export function Timeline({ today, yesterday, nowMs, quietTimes, reports }: Props) {
  const todayStart = lagosDayStartMs(nowMs);
  const elapsed = Math.floor((nowMs - todayStart) / MINUTE_MS);
  const markers = [...new Set(quietTimes)];
  const recent = reports.filter(({ atMs }) => atMs >= todayStart - DAY_MS && atMs <= nowMs);

  return (
    <section aria-labelledby="timeline" className="min-w-0 space-y-5 rounded-2xl border border-zinc-800 bg-[#111113] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="timeline" className="text-lg font-semibold tracking-tight">Power timeline</h2>
        <ul className="flex gap-4 text-xs text-zinc-300">
          {(["on", "off", "unknown"] as const).map((state) => (
            <li key={state} className="flex items-center gap-1.5 capitalize">
              <span className={`size-3 rounded-sm ${fills[state]}`} />{state}
            </li>
          ))}
        </ul>
      </div>
      <Strip
        label="Today" day={today} startMs={todayStart} elapsed={elapsed}
        quietTimes={markers} reports={recent.filter(({ atMs }) => atMs >= todayStart)}
      />
      <Strip
        label="Yesterday" day={yesterday} startMs={todayStart - DAY_MS} elapsed={yesterday.minutes.length}
        quietTimes={markers} reports={recent.filter(({ atMs }) => atMs < todayStart)}
      />
      {recent.length > 0 && (
        <p className="flex flex-wrap gap-x-3 text-xs text-zinc-400">
          Neighbour reports
          <span><span aria-hidden="true" className="text-[#cb8a7c]">▼</span> Light off</span>
          <span><span aria-hidden="true" className="text-[#87c7a5]">▲</span> Light on</span>
        </p>
      )}
    </section>
  );
}
