import { DEMO_BANNER } from "@/lib/constants";
import type { SensorCredentials } from "@/lib/sensor/credentials";
import type { PowerSource, SimulatedPower } from "@/lib/sensor/power";
import type { KeyValueStore } from "@/lib/sensor/storage";
import { useSensor } from "@/lib/sensor/useSensor";
import { lagosClock } from "@/lib/time";

type HeaderProps = { demo: boolean; simulate: boolean; onStop?: () => void };

export function SensorHeader({ demo, simulate, onStop }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-y-4 border-b border-zinc-900 py-5 max-[380px]:py-3 sm:py-6">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-200 max-[380px]:text-base">
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
          <path d="M4 17a12 12 0 1 1 24 0" stroke="#87c7a5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M3 22h7l4-11 4 16 4-10 2 5h5" stroke="#87c7a5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        LightProof
      </div>
      {demo && <p className="order-last w-full text-center text-sm text-zinc-400 sm:order-none sm:w-auto">{DEMO_BANNER}</p>}
      <div className="flex items-center gap-3">
        {simulate && (
          <span className="flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-200/5 px-3 py-1.5 font-mono text-[11px] font-medium tracking-widest text-amber-200/80 max-[380px]:px-2">
            <span className="size-1.5 rounded-full bg-current" />SIMULATED
          </span>
        )}
        {onStop && (
          <details className="relative">
            <summary aria-label="Sensor menu" className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-zinc-800 text-zinc-400 hover:text-white">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
              </svg>
            </summary>
            <button
              type="button"
              className="absolute right-0 z-10 mt-2 w-max cursor-pointer rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm text-red-200 hover:bg-zinc-800"
              onClick={onStop}
            >
              Stop this sensor
            </button>
          </details>
        )}
      </div>
    </header>
  );
}

export function PowerDial({ paused = false }: { paused?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 128" fill="none" stroke="currentColor" className="mx-auto h-[clamp(5rem,15dvh,9rem)] max-w-full">
      <path opacity=".22" d="M6 64h100m148 0h100" />
      <path strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" d="M48 64h15l6-7 8 14 6-7h22m150 0h22l6-7 8 14 6-7h15" />
      <circle cx="180" cy="64" r="60" opacity=".55" strokeWidth="6" strokeDasharray="1 5.283" />
      <circle cx="180" cy="64" r="49" opacity=".24" />
      <circle cx="180" cy="64" r="42" fill="currentColor" fillOpacity=".075" strokeOpacity=".42" />
      {paused ? (
        <path d="M172 49v30m16-30v30" strokeWidth="6" strokeLinecap="round" />
      ) : (
        <path d="M180 42v20m-12-12a20 20 0 1 0 24 0" strokeWidth="4.5" strokeLinecap="round" />
      )}
    </svg>
  );
}

type ScreenProps = {
  credentials: SensorCredentials;
  power: PowerSource;
  simulator: SimulatedPower | null;
  store: KeyValueStore;
  onStop: () => void;
};

export function SensorScreen({ credentials, power, simulator, store, onStop }: ScreenProps) {
  const { view, storageError, pause, resume, stop } = useSensor(store, power, credentials);

  function confirmStop() {
    if (!window.confirm("Stop this sensor? Unsent readings for this sensor will be cleared.")) return;
    stop();
    onStop();
  }

  const header = <SensorHeader demo={credentials.isDemo} simulate={power.simulated} onStop={confirmStop} />;
  if (storageError) {
    return <>{header}<p role="alert" className="py-8 text-amber-200">Recording stopped. Make space in browser storage and reload.</p></>;
  }
  if (!view) return <>{header}<p role="status" className="py-8">Starting sensor…</p></>;

  const { paused, charging, sinceMs, queued, lastUpload, battery } = view;
  const label = paused ? "PAUSED" : charging ? "LIGHT ON" : "LIGHT OFF";
  const color = paused ? "text-[#c7ad7d]" : charging ? "text-[#86bd9e]" : "text-[#cb8a7c]";
  const stats = [
    ["Feeder", credentials.feederName],
    ["Queued", String(queued)],
    ["Last upload", lastUpload === null ? "—" : `${lagosClock(lastUpload)} WAT`],
    ["Battery", battery === null ? "—" : `${Math.round(battery * 100)}%`],
  ];

  return (
    <>
      {header}
      <section className="flex flex-1 flex-col items-center justify-center gap-6 py-7 text-center max-[380px]:gap-4 max-[380px]:py-4 sm:gap-8">
        <div aria-live="polite" className={color}>
          <PowerDial paused={paused} />
          <h1 className="mt-4 text-[clamp(2.85rem,13vw,7.25rem)] leading-none font-semibold tracking-[-0.025em] max-[380px]:mt-2">
            {label}
          </h1>
          {sinceMs !== null && (
            <p className="mt-3 font-mono text-lg text-zinc-400 tabular-nums">
              since {lagosClock(sinceMs)} <span className="text-sm text-zinc-500">WAT</span>
            </p>
          )}
        </div>

        <div className="w-full max-w-sm space-y-4">
          {paused ? (
            <button
              className={`w-full cursor-pointer rounded-2xl border py-4 text-xl font-semibold ${charging ? "border-emerald-200/50 bg-[#87c7a5] text-black" : "border-zinc-700 bg-zinc-900 text-zinc-200"}`}
              onClick={resume}
            >
              Resume
            </button>
          ) : (
            <button className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-zinc-700 bg-zinc-900 px-3 text-sm font-medium text-zinc-300 hover:border-zinc-500 sm:text-base" onClick={pause}>
              <svg aria-hidden="true" viewBox="0 0 14 16" fill="currentColor" className="h-3.5">
                <rect x="1" width="4" height="16" rx="1" /><rect x="9" width="4" height="16" rx="1" />
              </svg>
              {"Pause — I'm unplugging on purpose"}
            </button>
          )}
          {simulator && (
            <div role="group" aria-label="Simulated power" className="grid grid-cols-2 gap-1 rounded-2xl border border-zinc-800 p-1">
              {[false, true].map((on) => (
                <button
                  key={String(on)}
                  aria-pressed={charging === on}
                  onClick={() => simulator.set(on)}
                  className="min-h-11 cursor-pointer rounded-xl text-sm font-medium text-zinc-400 hover:text-zinc-200 aria-pressed:bg-zinc-800 aria-pressed:text-zinc-200"
                >
                  {on ? "Power on" : "Power off"}
                </button>
              ))}
            </div>
          )}
        </div>
        {view.awake === false && <p role="alert" className="text-sm text-amber-200/80">Wake lock unavailable. Keep this screen on and the window visible.</p>}
        {view.warning && <p role="alert" className="text-sm text-amber-200/80">{view.warning}</p>}
      </section>

      <footer className="border-t border-zinc-900 pt-5 pb-14 sm:py-6">
        <dl className="grid grid-cols-[1fr_1.3fr_1fr] gap-x-3 gap-y-4 sm:grid-cols-[2.5fr_1fr_1fr_1fr]">
          {stats.map(([name, value]) => (
            <div key={name} className="first:col-span-full sm:first:col-span-1">
              <dt className="font-mono text-[11px] tracking-widest text-zinc-500 uppercase">{name}</dt>
              <dd className="mt-1 text-sm wrap-anywhere text-zinc-400 tabular-nums" aria-live={name === "Queued" ? "polite" : undefined}>{value}</dd>
            </div>
          ))}
        </dl>
      </footer>
    </>
  );
}
