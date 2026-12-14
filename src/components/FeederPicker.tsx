import Link from "next/link";
import { useEffect, useEffectEvent, useId, useState } from "react";
import { FEEDER_NAME_MAX_LENGTH, FEEDER_NAME_MIN_LENGTH } from "@/lib/constants";
import { DISCOS, type DiscoCode } from "@/lib/discos";
import { feederNameKey } from "@/lib/feederName";
import type { Band } from "@/lib/types";

export type FeederChoice = {
  disco: DiscoCode;
  feederName: string;
  existingSlug: string | null;
};

type Match = { slug: string; name: string; disco: DiscoCode; band: Band };

type Props = { onChange: (v: FeederChoice) => void; allowNew: boolean };

const field = "mt-2 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-zinc-100 placeholder:text-zinc-400 focus:border-[#87c7a5]";

export function FeederPicker({ onChange, allowNew }: Props) {
  const id = useId();
  const [disco, setDisco] = useState<DiscoCode | "">("");
  const [name, setName] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState(false);

  const showMatches = useEffectEvent((items: Match[]) => {
    setMatches(items);
    setError(false);
    if (!disco) return;
    const hit = items.find((item) => feederNameKey(item.name) === feederNameKey(name));
    const feederName = !allowNew && hit ? hit.name : name;
    onChange({ disco, feederName, existingSlug: hit?.slug ?? null });
  });

  useEffect(() => {
    if (!disco) return;
    const abort = new AbortController();
    const query = new URLSearchParams({ disco, q: name });
    async function search() {
      try {
        const response = await fetch(`/api/feeders?${query}`, { signal: abort.signal });
        if (!response.ok) throw new Error("Search failed");
        const items: Match[] = await response.json();
        if (!abort.signal.aborted) showMatches(items);
      } catch {
        if (!abort.signal.aborted) setError(true);
      }
    }
    void search();
    return () => abort.abort();
  }, [disco, name]);

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="min-w-0">
        DisCo
        <select
          className={field}
          value={disco}
          required
          onChange={(event) => {
            const code = event.target.value as DiscoCode;
            setDisco(code);
            setName("");
            setMatches([]);
            setError(false);
            onChange({ disco: code, feederName: "", existingSlug: null });
          }}
        >
          <option disabled value="">Choose a DisCo</option>
          {DISCOS.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}
        </select>
      </label>
      <label className="min-w-0">
        Feeder name
        <input
          className={field}
          placeholder={allowNew ? "Search or enter a name" : "Search existing feeders"}
          required
          disabled={!disco}
          autoComplete="off"
          minLength={FEEDER_NAME_MIN_LENGTH}
          maxLength={FEEDER_NAME_MAX_LENGTH}
          list={id}
          value={name}
          onChange={(event) => {
            if (!disco) return;
            const feederName = event.target.value;
            const match = matches.find((item) => item.name === feederName);
            setName(feederName);
            onChange({ disco, feederName, existingSlug: match?.slug ?? null });
          }}
        />
        <datalist id={id}>
          {matches.map((item) => (
            <option key={item.slug} value={item.name}>Band {item.band}</option>
          ))}
        </datalist>
        {error && <span role="alert" className="text-sm text-amber-300">Feeder search unavailable.</span>}
      </label>
      {!error && !allowNew && name.trim() && !matches.some((item) => feederNameKey(item.name) === feederNameKey(name)) && (
        <p className="text-sm text-zinc-400 sm:col-span-2">
          Can&apos;t find your feeder?{" "}
          <Link href="/sensor" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[#87c7a5] hover:underline">Add a sensor</Link>{" "}
          to start tracking it.
        </p>
      )}
    </div>
  );
}
