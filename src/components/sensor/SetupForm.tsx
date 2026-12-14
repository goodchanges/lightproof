import { useState } from "react";
import { FeederPicker, type FeederChoice } from "@/components/FeederPicker";
import { BANDS, BAND_MINIMUM_HOURS } from "@/lib/bands";
import { RegisterSensorSchema, type RegisterSensorInput } from "@/lib/readings/schema";
import type { Band } from "@/lib/types";

const checklist = [
  "This device has a battery and is plugged into a wall socket that gets grid (NEPA) power only — not generator, inverter or solar",
  "Screen brightness turned to the lowest (the screen stays on)",
  "Laptop: lid stays open, and LightProof stays in its own window, not a background tab",
  "LightProof is on my browser's keep-awake list",
  "I understand my readings are shown publicly for this feeder (no names or location)",
];

export const startButton = "flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#87c7a5] px-6 py-4 text-base font-semibold text-zinc-950 motion-safe:transition-[background-color] enabled:cursor-pointer enabled:hover:bg-[#a1d5ba] disabled:bg-zinc-800 disabled:text-zinc-300";

type Props = {
  charging: boolean;
  busy: boolean;
  start: (input: RegisterSensorInput) => void;
};

export function SetupForm({ charging, busy, start }: Props) {
  const [choice, setChoice] = useState<FeederChoice | null>(null);
  const [band, setBand] = useState<Band>("A");
  const [checked, setChecked] = useState(() => checklist.map(() => false));
  const input = RegisterSensorSchema.safeParse({
    disco: choice?.disco, feederName: choice?.feederName, band,
  });
  const ready = charging && !busy && input.success && checked.every(Boolean);

  return (
    <form
      className="mx-auto w-full max-w-2xl space-y-7 py-10 text-sm text-zinc-200 [color-scheme:dark]"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready && input.success) start(input.data);
      }}
    >
      <h1 className="text-3xl font-semibold tracking-tight">Set up your sensor</h1>
      <FeederPicker onChange={setChoice} allowNew />
      <label className="block">
        Band
        <select
          className="mt-2 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base"
          value={band}
          onChange={(event) => setBand(event.target.value as Band)}
        >
          {BANDS.map((b) => (
            <option key={b} value={b}>Band {b} · {BAND_MINIMUM_HOURS[b]} h/day</option>
          ))}
        </select>
      </label>
      <fieldset className="space-y-2 border-t border-zinc-800 pt-5">
        <legend className="pr-4 font-semibold">Before you start</legend>
        {checklist.map((text, i) => (
          <label key={text} className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5 leading-relaxed">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-[#87c7a5]"
              checked={checked[i]}
              onChange={(event) => {
                const value = event.target.checked;
                setChecked((values) => values.map((v, j) => j === i ? value : v));
              }}
            />
            <span>
              {text}
              {text.includes("keep-awake") && (
                <span className="mt-2 block space-y-1 text-zinc-400">
                  <span className="block">Chrome → Settings → Performance → <em>Always keep these sites active</em></span>
                  <span className="block">Edge → Settings → System and performance → <em>Never put these sites to sleep</em></span>
                </span>
              )}
            </span>
          </label>
        ))}
      </fieldset>
      {!charging && <p role="status" className="text-amber-300">Plug in to start</p>}
      <button className={startButton} disabled={!ready}>
        {busy ? "Starting…" : "Start sensor"}
      </button>
    </form>
  );
}
