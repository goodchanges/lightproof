"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { FeederPicker, type FeederChoice } from "@/components/FeederPicker";
import { REPORT_COOLDOWN_MS } from "@/lib/constants";
import { DISCOS, discoName, type DiscoCode } from "@/lib/discos";
import { lagosClock, MINUTE_MS } from "@/lib/time";
import type { PowerState } from "@/lib/types";

type Feeder = { disco: DiscoCode; slug: string; name: string };
type Result =
  | { kind: "sent"; time: string; slug: string }
  | { kind: "error"; message: string };

const feederKey = "lp.report.feeder";
const deviceKey = "lp.deviceKey";
const sendError = "Couldn't send. Check your connection and try again.";
let sessionKey: string | undefined;

function getDeviceKey() {
  if (sessionKey) return sessionKey;
  try {
    const saved = localStorage.getItem(deviceKey);
    if (saved && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(saved)) {
      sessionKey = saved;
      return saved;
    }
  } catch {
    // Storage may be blocked. Keep the same key for this browser session.
  }
  sessionKey = crypto.randomUUID();
  try {
    localStorage.setItem(deviceKey, sessionKey);
  } catch {
    // The in-memory key is still usable.
  }
  return sessionKey;
}

function subscribeToStorage(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function readFeeder() {
  try {
    return localStorage.getItem(feederKey);
  } catch {
    return null;
  }
}

function rememberedFeeder(raw: string | null): Feeder | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (
      saved && DISCOS.some(({ code }) => code === saved.disco) &&
      typeof saved.slug === "string" && saved.slug.length > 0 && saved.slug.length <= 120 &&
      typeof saved.name === "string" && saved.name.trim()
    ) return { disco: saved.disco, slug: saved.slug, name: saved.name };
  } catch {
    // A missing or damaged preference should leave the picker usable.
  }
  return null;
}

function reportTime(response: Response) {
  const timestamp = Date.parse(response.headers.get("Date") ?? "");
  return lagosClock(Number.isFinite(timestamp) ? timestamp : Date.now());
}

const actions = [
  { state: "off", label: "Light don go", color: "bg-[#cb8a7c] enabled:hover:bg-[#dfa193] disabled:bg-[#cb8a7c]/15 disabled:text-[#cb8a7c]" },
  { state: "on", label: "Light don come", color: "bg-[#87c7a5] enabled:hover:bg-[#a1d5ba] disabled:bg-[#87c7a5]/15 disabled:text-[#87c7a5]" },
] as const;

export function ReportForm() {
  const saved = useSyncExternalStore(subscribeToStorage, readFeeder, () => null);
  // A choice made in this tab takes precedence, even if storage is blocked.
  const [choice, setChoice] = useState<Feeder | null>();
  const feeder = choice === undefined ? rememberedFeeder(saved) : choice;
  const [sending, setSending] = useState<PowerState | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const pending = useRef(false);

  function remember(next: Feeder | null) {
    setChoice(next);
    setResult(null);
    try {
      if (next) localStorage.setItem(feederKey, JSON.stringify(next));
      else localStorage.removeItem(feederKey);
    } catch {
      // The selection is still available in component state.
    }
  }

  function choose({ disco, feederName, existingSlug }: FeederChoice) {
    if (pending.current) return;
    if (existingSlug) remember({ disco, name: feederName, slug: existingSlug });
    else if (feeder) remember(null);
  }

  async function report(state: PowerState) {
    if (!feeder || pending.current) return;
    pending.current = true;
    setSending(state);
    setResult(null);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feederSlug: feeder.slug, state, deviceKey: getDeviceKey() }),
      });
      if (response.status === 201) {
        setResult({ kind: "sent", time: reportTime(response), slug: feeder.slug });
      } else if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After"));
        const waitMs = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : REPORT_COOLDOWN_MS;
        const minutes = Math.ceil(waitMs / MINUTE_MS);
        setResult({
          kind: "error",
          message: `You reported this feeder a few minutes ago. Try again in ${minutes} min.`,
        });
      } else if (response.status === 404) {
        remember(null);
        setResult({ kind: "error", message: "That feeder no longer exists. Pick it again." });
      } else {
        setResult({ kind: "error", message: sendError });
      }
    } catch {
      setResult({ kind: "error", message: sendError });
    } finally {
      pending.current = false;
      setSending(null);
    }
  }

  // An exact match can still be the prefix of a longer feeder name. Keep
  // the picker editable until a report is sent or a saved selection is restored.
  const showSelection = choice === undefined || sending !== null || result !== null;

  return (
    <div className="mt-6 sm:mt-8">
      <section aria-label="Your feeder" className="rounded-2xl border border-zinc-800 bg-[#111113] p-5 text-sm text-zinc-300 sm:p-6">
        {feeder && showSelection ? (
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-zinc-400">{discoName(feeder.disco)}</p>
              <p className="mt-1 text-lg font-semibold tracking-tight wrap-anywhere text-zinc-100">{feeder.name}</p>
            </div>
            <button
              type="button" disabled={!!sending} onClick={() => remember(null)}
              className="min-h-11 shrink-0 cursor-pointer rounded-xl border border-zinc-700 px-4 font-medium hover:bg-zinc-800 disabled:text-zinc-400"
            >
              Change
            </button>
          </div>
        ) : (
          <FeederPicker allowNew={false} onChange={choose} />
        )}
      </section>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4" aria-busy={!!sending}>
        {actions.map(({ state, label, color }) => (
          <button
            key={state} type="button" disabled={!feeder || !!sending} onClick={() => report(state)}
            className={`flex min-h-20 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl p-4 text-xl font-semibold tracking-tight text-zinc-950 disabled:cursor-not-allowed sm:min-h-28 sm:text-2xl ${color}`}
          >
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={state === "on" ? "M12 20V4m-7 7 7-7 7 7" : "M12 4v16m-7-7 7 7 7-7"} />
            </svg>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">
        Reports show as neighbour confirmations. Only sensors count towards the hours.
      </p>
      <div role="status" aria-live="polite" className="mt-5">
        {sending && <p className="text-zinc-300">Sending…</p>}
        {result?.kind === "sent" && (
          <p className="rounded-xl border border-[#87c7a5]/30 bg-[#87c7a5]/10 p-4 text-zinc-100">
            Thanks — reported at {result.time} WAT.{" "}
            <Link href={`/feeder/${encodeURIComponent(result.slug)}`} prefetch={false} className="inline-flex min-h-11 items-center font-medium text-[#87c7a5] hover:underline">
              See your feeder →
            </Link>
          </p>
        )}
        {result?.kind === "error" && (
          <p className="rounded-xl border border-amber-200/20 bg-amber-100/5 p-4 text-amber-200">{result.message}</p>
        )}
      </div>
    </div>
  );
}
