import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { VERDICT_DAYS } from "@/lib/constants";
import { DISCOS, discoName } from "@/lib/discos";
import type { FeederSummary } from "@/lib/feeders/summary";
import { formatHours } from "@/lib/format";
import { loadCounters, loadFilteredFeederSummaries } from "@/lib/server/feeders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Feeders | LightProof" };

const requestTime = cache(() => Date.now());

const badges = {
  broken: { label: "Broken", color: "bg-[#cb8a7c]/10 text-[#cb8a7c]" },
  kept: { label: "Kept", color: "bg-[#87c7a5]/10 text-[#87c7a5]" },
  insufficient: { label: "Not enough data", color: "bg-zinc-800 text-zinc-300" },
};

function Counters({ counters }: { counters: Awaited<ReturnType<typeof loadCounters>> }) {
  const { sensorsOnline, feedersTracked, outageHours } = counters;
  const value = "text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums";
  return (
    <div className="mt-6 grid grid-cols-2 gap-y-3 text-sm text-zinc-400 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-5">
      <p><span className={value}>{sensorsOnline}</span> {sensorsOnline === 1 ? "sensor" : "sensors"} online</p>
      <span aria-hidden="true" className="hidden text-zinc-600 sm:block">·</span>
      <p><span className={value}>{feedersTracked}</span> {feedersTracked === 1 ? "feeder" : "feeders"} tracked</p>
      <span aria-hidden="true" className="hidden text-zinc-600 sm:block">·</span>
      <p className="col-span-2">
        <span className={value}>{formatHours(outageHours)}</span> hours of outages recorded this week
      </p>
    </div>
  );
}

function Filters({ disco, q }: { disco: string; q: string }) {
  const field = "h-12 w-full min-w-0 rounded-xl border border-zinc-700 bg-[#111113] px-3 text-zinc-100 outline-none focus:border-[#87c7a5] focus:ring-2 focus:ring-[#87c7a5]/20";
  return (
    <form action="/feeders" method="get" role="search" className="grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,17rem)_auto]">
      <label className="relative col-span-2 min-w-0 sm:col-span-1">
        <span className="sr-only">Feeder name</span>
        <svg aria-hidden="true" className="absolute top-3.5 left-4 text-zinc-400" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" strokeLinecap="round" />
        </svg>
        <input name="q" type="search" defaultValue={q} placeholder="Search by feeder name" className={`${field} pl-12 placeholder:text-zinc-400`} />
      </label>
      <label className="min-w-0">
        <span className="sr-only">DisCo</span>
        <select name="disco" defaultValue={disco} className={`${field} cursor-pointer scheme-dark`}>
          <option value="">All DisCos</option>
          {DISCOS.map(({ code }) => <option key={code} value={code}>{discoName(code)}</option>)}
        </select>
      </label>
      <button className="h-12 cursor-pointer rounded-xl bg-[#87c7a5] px-6 font-medium text-zinc-950 hover:bg-[#a1d5ba]" type="submit">
        Search
      </button>
    </form>
  );
}

function FeederRow({ feeder }: { feeder: FeederSummary }) {
  const { slug, name, disco, band, verdict, sensorsOnline } = feeder;
  const badge = badges[verdict.kind];
  const mobileLabel = "mb-1 block text-xs text-zinc-400 lg:hidden";
  return (
    <tr className="grid grid-cols-3 gap-x-2 gap-y-2 p-5 text-sm text-zinc-300 tabular-nums hover:bg-white/[0.02] lg:table-row lg:[&>td]:px-3 lg:[&>td]:py-6">
      <th scope="row" className="col-span-3 text-left text-lg font-semibold tracking-tight wrap-anywhere lg:px-6 lg:py-6 lg:text-base">
        <Link prefetch={false} href={`/feeder/${slug}`} className="text-zinc-100 hover:text-[#87c7a5] hover:underline">
          {name}
          <svg aria-hidden="true" width="15" height="15" className="ml-1.5 inline-block text-[#87c7a5]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        </Link>
      </th>
      <td className="col-span-2 text-zinc-400">{discoName(disco)}</td>
      <td className="text-right lg:text-center"><span className="lg:hidden">Band </span>{band}</td>
      <td className="pt-3 font-medium text-zinc-100 lg:text-right">
        <span aria-hidden="true" className={mobileLabel}>Measured</span>
        {verdict.averageHours === null ? "—" : `${formatHours(verdict.averageHours)} h/day`}
      </td>
      <td className="pt-3 lg:text-right">
        <span aria-hidden="true" className={mobileLabel}>Promise</span>
        {verdict.bandMinimum} h/day
      </td>
      <td className="pt-3 text-right">
        <span aria-hidden="true" className={mobileLabel}>Sensors online</span>
        {sensorsOnline}
      </td>
      <td className="col-span-3 pt-3 lg:text-right">
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap ${badge.color}`}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {badge.label}
        </span>
      </td>
    </tr>
  );
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export default async function FeedersPage({ searchParams }: PageProps<"/feeders">) {
  const params = await searchParams;
  const q = first(params.q);
  const requestedDisco = first(params.disco);
  const disco = DISCOS.find(({ code }) => code === requestedDisco)?.code ?? "";
  const nowMs = requestTime();
  const [counters, feeders] = await Promise.all([
    loadCounters(nowMs),
    loadFilteredFeederSummaries(nowMs, disco, q),
  ]);

  return (
    <div className="min-h-dvh flex-1 bg-zinc-950 px-4 pb-12 font-sans text-zinc-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-zinc-800 py-4 sm:py-5">
          <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-200">
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
              <path d="M4 17a12 12 0 1 1 24 0" stroke="#87c7a5" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M3 22h7l4-11 4 16 4-10 2 5h5" stroke="#87c7a5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            LightProof
          </div>
          <Link href="/sensor" prefetch={false} className="flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-4 text-sm font-medium hover:bg-zinc-800">
            <span aria-hidden="true" className="text-lg text-[#87c7a5]">+</span> Add a sensor
          </Link>
        </header>
        <main>
          <div className="py-7 sm:py-10">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Feeders</h1>
            <Counters counters={counters} />
          </div>
          <Filters disco={disco} q={q} />
          <div className="mt-7 mb-3 flex flex-wrap items-baseline justify-between gap-2 text-sm text-zinc-400">
            <p>Last {VERDICT_DAYS} complete days · Largest shortfall first</p>
            {(q || disco) && <Link href="/feeders" prefetch={false} className="text-[#87c7a5] hover:underline">Clear filters</Link>}
          </div>
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
            {feeders.length ? (
              <table className="block w-full text-left lg:table">
                <caption className="sr-only">Measured daily supply compared with the band promise</caption>
                <thead className="sr-only bg-zinc-900 text-sm text-zinc-400 lg:not-sr-only">
                  <tr className="[&>th]:px-3 [&>th]:py-4 [&>th]:font-normal">
                    <th scope="col" className="w-[26%]"><span className="pl-3">Feeder</span></th>
                    <th scope="col">DisCo</th>
                    <th scope="col" className="text-center">Band</th>
                    <th scope="col" className="text-right">Measured</th>
                    <th scope="col" className="text-right">Promise</th>
                    <th scope="col" className="text-right">Sensors online</th>
                    <th scope="col" className="text-right">Verdict</th>
                  </tr>
                </thead>
                <tbody className="block divide-y divide-zinc-800 lg:table-row-group">
                  {feeders.map((feeder) => <FeederRow key={feeder.slug} feeder={feeder} />)}
                </tbody>
              </table>
            ) : (
              <p className="px-6 py-12 text-center text-zinc-300">
                No feeders yet.{" "}
                <Link href="/sensor" prefetch={false} className="text-[#87c7a5] hover:underline">Be the first to add a sensor.</Link>
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
