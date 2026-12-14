import { formatHours } from "@/lib/format";
import type { DayStats } from "@/lib/supply/types";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });
const plotTop = 20;
const plotHeight = 168;
const baseline = plotTop + plotHeight;

function y(hours: number) {
  return baseline - (hours / 24) * plotHeight;
}

export function DayChart({ days, bandMinimum }: { days: DayStats[]; bandMinimum: number }) {
  const bars = days.map(({ date, measuredHours }) => {
    // The engine supplies a Lagos calendar date, already independent of the server's timezone.
    const day = weekday.format(new Date(date));
    const number = date.slice(-2);
    const value = measuredHours === null ? "not enough data" : `${formatHours(measuredHours)} h`;
    return { date, day, number, measuredHours, label: `${day} ${number} · ${value}` };
  });
  const description = bars.map((bar) => bar.label).join(", ");
  const step = 100 / bars.length;

  return (
    <section aria-labelledby="daily" className="min-w-0 p-5 sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="daily" className="text-lg font-semibold tracking-tight">Daily supply</h2>
        <span className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-5 border-t border-dashed" />{bandMinimum} h promise
        </span>
      </div>
      <div className="relative mt-4 pl-7">
        <div aria-hidden="true" className="absolute inset-y-0 left-0 font-mono text-xs text-zinc-400">
          {[24, 12, 0].map((h) => (
            <span key={h} className="absolute -translate-y-1/2" style={{ top: y(h) }}>{h}</span>
          ))}
        </div>
        <svg
          width="100%" height={baseline + 50} role="img"
          aria-label={`Daily supply in hours. Promise ${bandMinimum} h/day. ${description}.`}
          className="text-xs tabular-nums"
        >
          <defs>
            <pattern id="insufficient" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#27272a" />
              <path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke="#45454b" />
            </pattern>
          </defs>
          {[24, 18, 12, 6, 0].map((h) => (
            <line key={h} x2="100%" y1={y(h)} y2={y(h)} stroke="#303034" />
          ))}
          {bars.map(({ date, day, number, measuredHours, label }, i) => {
            const top = y(measuredHours ?? 24);
            return (
              <svg key={date} x={`${i * step}%`} width={`${step}%`} height="100%" textAnchor="middle">
                <title>{label}</title>
                <rect
                  x="16%" y={top} width="68%" height={baseline - top} rx="4"
                  fill={measuredHours === null ? "url(#insufficient)" : "#87c7a5"}
                />
                <text x="50%" y={baseline + 22} fill="#d4d4d8">{day}</text>
                <text x="50%" y={baseline + 39} fill="#a1a1aa">{number}</text>
              </svg>
            );
          })}
          <line
            x2="100%" y1={y(bandMinimum)} y2={y(bandMinimum)}
            stroke="#fafafa" strokeDasharray="5 4" strokeWidth="1.5" pointerEvents="none"
          />
          {/* Keep values legible even where the promise line crosses a label. */}
          {bars.map(({ date, measuredHours }, i) => measuredHours !== null && (
            <text
              key={date} x={`${(i + 0.5) * step}%`} y={y(measuredHours) - 6} textAnchor="middle"
              fill="#e4e4e7" stroke="#111113" strokeWidth="3" paintOrder="stroke" fontWeight="500"
            >
              {formatHours(measuredHours)}
            </text>
          ))}
        </svg>
      </div>
      {bars.some((bar) => bar.measuredHours === null) && (
        <p className="mt-2 flex items-center gap-2 text-xs text-zinc-400">
          <svg width="16" height="12" aria-hidden="true">
            <rect width="16" height="12" rx="2" fill="url(#insufficient)" />
          </svg>
          not enough data
        </p>
      )}
    </section>
  );
}
