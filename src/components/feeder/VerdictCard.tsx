import { MIN_DAY_COVERAGE, MIN_SUFFICIENT_DAYS, VERDICT_DAYS } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import type { SupplyResult, Verdict } from "@/lib/supply/types";
import { VerdictNumber } from "./VerdictNumber";

type Props = {
  animate?: boolean;
  verdict: Verdict;
  confidence: SupplyResult["confidence"];
  bandMismatch: boolean;
};

export function VerdictCard({ verdict, confidence, bandMismatch, animate = false }: Props) {
  const { kind, averageHours, sufficientDays, bandMinimum } = verdict;
  const { sensorCount, coverage, mostlySingleSensor } = confidence;
  const broken = kind === "broken";

  return (
    <section aria-labelledby="verdict" className="flex min-w-0 flex-col justify-between gap-6 p-5 sm:p-7 lg:p-8">
      <p className="font-mono text-xs font-medium tracking-[0.12em] text-zinc-400 uppercase">
        {VERDICT_DAYS}-day verdict
      </p>
      {averageHours === null ? (
        <div>
          <h2 id="verdict" className="text-[2rem] leading-[1.08] font-semibold tracking-tight text-balance text-zinc-50 sm:text-[2.5rem]">
            Not enough data yet
          </h2>
          <p className="mt-3 max-w-sm text-base leading-relaxed text-balance text-zinc-300">
            Needs {MIN_SUFFICIENT_DAYS} full days with at least {Math.round(MIN_DAY_COVERAGE * 100)}% coverage — {sufficientDays} so far
          </p>
          <div aria-hidden="true" className="mt-4 flex max-w-56 gap-1.5">
            {Array.from({ length: MIN_SUFFICIENT_DAYS }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-sm ${i < sufficientDays ? "bg-[#87c7a5]" : "bg-zinc-700"}`} />
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2 id="verdict" className={`text-2xl font-semibold tracking-tight ${broken ? "text-[#cb8a7c]" : "text-[#87c7a5]"}`}>
            {broken ? "Promise broken" : "Promise kept"}
          </h2>
          <p className="mt-2 text-base text-zinc-300">
            {broken && <span className="sr-only"> — </span>}
            <span className="block text-xl font-medium text-zinc-300">
              <strong className="text-6xl font-semibold tracking-tighter text-zinc-50 tabular-nums sm:text-7xl">
                {animate && kind !== "insufficient"
                  ? <VerdictNumber averageHours={averageHours} />
                  : formatHours(averageHours)}
              </strong>{" "}h/day
            </span>
            <span className="mt-2 block">measured over {sufficientDays} days (promise: {bandMinimum})</span>
          </p>
        </div>
      )}
      <div className="space-y-2 border-t border-zinc-800 pt-4 text-sm leading-relaxed text-zinc-400">
        <p>
          {sensorCount} {sensorCount === 1 ? "sensor" : "sensors"} · {Math.round(coverage * 100)}% of the time covered
          {mostlySingleSensor && " · mostly one sensor"}
        </p>
        {bandMismatch && <p className="text-amber-200">Some hosts reported a different band</p>}
      </div>
    </section>
  );
}
