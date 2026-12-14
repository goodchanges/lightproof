"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { RegisterSensorInput } from "@/lib/readings/schema";
import {
  clearCredentials, loadCredentials, parseCredentials, saveCredentials, sensorDataStore,
  type SensorCredentials,
} from "@/lib/sensor/credentials";
import {
  realPowerSource, simulatedPowerSource, type PowerSource, type SimulatedPower,
} from "@/lib/sensor/power";
import { prefixedStore, type KeyValueStore, type SensorMode } from "@/lib/sensor/storage";
import { PowerDial, SensorHeader, SensorScreen } from "./SensorScreen";
import { SetupForm, startButton } from "./SetupForm";

type Session = {
  store: KeyValueStore;
  credentials: SensorCredentials | null;
  power: PowerSource | null;
  simulator: SimulatedPower | null;
};

type Props = { mode: SensorMode; simulate: boolean };

export function SensorApp({ mode, simulate }: Props) {
  const demo = mode === "demo";
  const [session, setSession] = useState<Session | null>(null);
  const [charging, setCharging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;

    const prefix = `lp.${mode}.`;
    function registrationChanged(event: StorageEvent) {
      if (event.key !== null && event.key !== prefix + "credentials") return;
      disposed = true;
      unsubscribe?.();
      setSession(null);
      setError("Sensor settings changed in another window. Reload to continue.");
    }

    async function initialize() {
      const store = prefixedStore(window.localStorage, prefix);
      const credentials = loadCredentials(store, mode);
      const data = credentials && sensorDataStore(store, credentials.sensorId);
      const simulator = simulate && demo
        ? simulatedPowerSource(data?.getItem("simCharging") !== "false")
        : null;
      const power = simulator ?? await realPowerSource();
      if (disposed) return;
      setCharging(power?.isCharging() ?? false);
      unsubscribe = power?.onChange(setCharging);
      setSession({ store, credentials, power, simulator });
    }

    window.addEventListener("storage", registrationChanged);
    initialize().catch(() => {
      if (!disposed) setError("Could not open sensor storage. Allow site storage and reload.");
    });
    return () => {
      window.removeEventListener("storage", registrationChanged);
      disposed = true;
      unsubscribe?.();
    };
  }, [mode, demo, simulate]);

  async function start(input: RegisterSensorInput) {
    if (busy || !session?.power?.isCharging() || ("demo" in input) !== demo) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/sensors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error("Registration failed");
      const credentials = parseCredentials(await response.json(), mode);
      saveCredentials(session.store, credentials);
      setSession({ ...session, credentials });
    } catch {
      setError("Could not start the sensor. Check your connection and site storage, then try again.");
    } finally {
      setBusy(false);
    }
  }

  function stop() {
    if (!session?.credentials) return;
    clearCredentials(session.store, session.credentials.sensorId);
    session.simulator?.set(true);
    setSession({ ...session, credentials: null });
  }

  function content() {
    if (session?.credentials && session.power) {
      return (
        <SensorScreen
          credentials={session.credentials}
          power={session.power}
          simulator={session.simulator}
          store={session.store}
          onStop={stop}
        />
      );
    }

    const header = <SensorHeader demo={demo} simulate={simulate} />;
    if (!session) {
      return <>{header}{!error && <p className="my-auto text-center" role="status">Checking device…</p>}</>;
    }
    if (!session.power) {
      return (
        <>
          {header}
          <p className="mx-auto my-auto max-w-lg text-center text-xl leading-relaxed">
            {"This device can't be a sensor. Use Chrome or Edge on an Android phone or a laptop, or "}
            <Link className="inline-flex min-h-11 items-center text-[#87c7a5] underline" href="/report" prefetch={false}>report manually</Link>
          </p>
        </>
      );
    }

    return (
      <>
        {header}
        {demo ? (
          <section className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center py-12 text-center">
            <div className="text-[#87c7a5]"><PowerDial /></div>
            <h1 className="mt-7 text-4xl font-semibold tracking-tight text-zinc-100 sm:text-5xl">Try the sensor</h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-zinc-400">
              {simulate
                ? "Switch the simulated power off and on to see how LightProof records an outage."
                : "Start plugged in, then disconnect your charger to see how LightProof records an outage."}
            </p>
            {!charging && <p className="mt-5 text-amber-300" role="status">Plug in to start</p>}
            <button
              className={`${startButton} mt-8 max-w-xs`}
              disabled={busy || !charging}
              onClick={() => start({ demo: true })}
            >
              {busy ? "Starting…" : "Start demo sensor"}
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10h14m-6-6 6 6-6 6" />
              </svg>
            </button>
          </section>
        ) : (
          <SetupForm charging={charging} busy={busy} start={start} />
        )}
      </>
    );
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-zinc-950 px-4 font-sans text-zinc-300 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        {content()}
        {error && <p role="alert" className="py-6 text-center text-amber-200">{error}</p>}
      </div>
    </main>
  );
}
