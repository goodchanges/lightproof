import { Fragment } from "react";
import { VERDICT_DAYS } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import type { ReportedOutage } from "@/lib/supply/reports";
import { lagosClock, lagosDateString } from "@/lib/time";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

function edge(ms: number, uncertain: boolean) {
  const date = lagosDateString(ms);
  return (
    <time dateTime={new Date(ms).toISOString()}>
      {uncertain && "about "}
      <span className="whitespace-nowrap">{weekday.format(new Date(date))} {date.slice(-2)} · {lagosClock(ms)}</span>
    </time>
  );
}

export function OutageLog({ outages }: { outages: ReportedOutage[] }) {
  return (
    <section aria-labelledby="outages" className="min-w-0 rounded-2xl border border-zinc-800 bg-[#111113] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="outages" className="text-lg font-semibold tracking-tight">Outage log</h2>
        <p className="text-xs text-zinc-400">Last {VERDICT_DAYS} days + today</p>
      </div>
      {outages.length ? (
        <div className="mt-4 max-h-80 overflow-y-auto lg:max-h-44">
          <table className="w-full text-left text-xs text-zinc-200 tabular-nums sm:text-sm">
            <caption className="sr-only">Most recent outages first, in WAT</caption>
            <thead className="sticky top-0 bg-[#111113] text-zinc-400">
              <tr>
                <th className="pb-2 font-normal">Start</th>
                <th className="pb-2 font-normal">End</th>
                <th className="pb-2 text-right font-normal">Duration</th>
              </tr>
            </thead>
            <tbody>
              {outages.slice().reverse().map((outage) => (
                <Fragment key={outage.startMs}>
                  <tr className="border-t border-zinc-800">
                    <td className="py-3 pr-2">{edge(outage.startMs, outage.startUncertain)}</td>
                    <td className="py-3 pr-2">
                      {outage.endMs === null
                        ? <span className="text-[#cb8a7c]">ongoing</span>
                        : edge(outage.endMs, outage.endUncertain)}
                    </td>
                    <td className="py-3 text-right">{formatDuration(outage.durationMinutes)}</td>
                  </tr>
                  {outage.neighbourReports > 0 && (
                    <tr>
                      <td colSpan={3} className="pb-3 text-xs text-zinc-400">
                        {outage.neighbourReports} {outage.neighbourReports === 1 ? "neighbour" : "neighbours"} reported
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-5 border-t border-zinc-800 pt-5 text-sm text-zinc-400">
          No outages recorded in this period.
        </p>
      )}
    </section>
  );
}
