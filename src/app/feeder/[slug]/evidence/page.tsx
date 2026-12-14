import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DemoBanner } from "@/components/feeder/DemoBanner";
import { EvidenceForm, PrintButton } from "@/components/feeder/EvidenceForm";
import { VerdictCard } from "@/components/feeder/VerdictCard";
import { BAND_MINIMUM_HOURS, DEMO_BANNER, MIN_DAY_COVERAGE } from "@/lib/constants";
import { discoName } from "@/lib/discos";
import { formatDuration, formatHours } from "@/lib/format";
import { roundingNote } from "@/lib/letter";
import { loadFeederView, type FeederView } from "@/lib/server/feeders";
import { attachNeighbourCounts } from "@/lib/supply/reports";
import { lagosClock, lagosDateString, lagosDayStartMs, MINUTE_MS } from "@/lib/time";
import styles from "./evidence.module.css";

export const dynamic = "force-dynamic";
type Props = PageProps<"/feeder/[slug]/evidence">;

const loadPack = cache(async (slug: string) => {
  const nowMs = Date.now();
  const view = await loadFeederView(slug, nowMs);
  if (!view) notFound();
  return { view, nowMs };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view } = await loadPack((await params).slug);
  return { title: `Evidence pack — ${view.feeder.name}` };
}

async function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const proto = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim();
  const local = host?.startsWith("localhost:") || host?.startsWith("127.0.0.1:");
  return `${proto === "http" || (!proto && local) ? "http" : "https"}://${host}`;
}

// The engine has already converted these calendar dates to Lagos time.
const calendar = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "2-digit", month: "short", timeZone: "UTC",
});

function dateLabel(date: string, year = false) {
  const label = calendar.format(new Date(date)).replace(",", "");
  return year ? `${label} ${date.slice(0, 4)}` : label;
}

function edge(ms: number, uncertain: boolean) {
  const day = dateLabel(lagosDateString(ms)).slice(0, 6);
  return (
    <time dateTime={new Date(ms).toISOString()}>
      {uncertain && "about "}<span className="whitespace-nowrap">{day} · {lagosClock(ms)}</span>
    </time>
  );
}

function completeDayOutages({ outages, reports }: FeederView, cutoff: number) {
  return outages.filter((outage) => outage.startMs < cutoff).map((outage) => {
    if (outage.endMs !== null && outage.endMs <= cutoff) return outage;
    // Midnight is a reporting cutoff, not a restoration. Count only the
    // observed start edge and never credit a report of power returning today.
    const clipped = {
      ...outage,
      endMs: null,
      endUncertain: false,
      durationMinutes: (cutoff - outage.startMs) / MINUTE_MS,
    };
    return attachNeighbourCounts([clipped], reports)[0];
  }).reverse();
}

export default async function EvidencePage({ params }: Props) {
  const { view, nowMs } = await loadPack((await params).slug);
  const { feeder, supply, bandMismatch } = view;
  const { days, verdict, confidence } = supply;
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const period = `${dateLabel(first, first.slice(0, 4) !== last.slice(0, 4))} – ${dateLabel(last, true)}`;
  const feederPath = `/feeder/${feeder.slug}`;
  const feederUrl = `${await siteUrl()}${feederPath}`;
  const disco = discoName(feeder.disco);
  const minimum = BAND_MINIMUM_HOURS[feeder.band];
  const outages = completeDayOutages(view, lagosDayStartMs(nowMs));
  const note = verdict.averageHours === null ? "" : roundingNote(verdict.averageHours, minimum);

  return (
    <div className={`${styles.pack} min-h-dvh flex-1 bg-zinc-950 px-4 pb-12 font-sans text-zinc-100 sm:px-8`}>
      {feeder.isDemo && (
        <div className={styles.watermark} aria-hidden="true"><span>{DEMO_BANNER.toUpperCase()}</span></div>
      )}
      <div className="mx-auto max-w-4xl">
        <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950 py-4 sm:py-5 print:hidden">
          <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-200">
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
              <path d="M4 17a12 12 0 1 1 24 0" stroke="#87c7a5" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M3 22h7l4-11 4 16 4-10 2 5h5" stroke="#87c7a5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            LightProof
          </div>
          {feeder.isDemo && <DemoBanner />}
          <PrintButton />
        </nav>
        <main className="space-y-5 sm:space-y-6">
          <header className="pt-5 sm:pt-7">
            <Link href={feederPath} prefetch={false} className="mb-5 inline-block text-sm text-[#87c7a5] hover:underline print:hidden">
              ← Back to feeder
            </Link>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Evidence pack</h1>
            <p className="mt-3 text-xl font-medium tracking-tight wrap-anywhere sm:text-2xl">{feeder.name}</p>
            <p className="mt-1 text-sm text-zinc-300 sm:text-base">
              {disco} · Band {feeder.band} promises at least {minimum} h/day
            </p>
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-1 text-sm tabular-nums">
              <p className="font-medium">{period}</p>
              <p className="text-zinc-400">Generated {dateLabel(lagosDateString(nowMs), true)} {lagosClock(nowMs)} WAT</p>
            </div>
            <p className="mt-1 text-sm wrap-anywhere text-zinc-400">{feederUrl}</p>
          </header>
          <div className={`${styles.summary} rounded-2xl border border-zinc-800 bg-[#111113]`}>
            <VerdictCard verdict={verdict} confidence={confidence} bandMismatch={bandMismatch} />
            {note && <p className="px-5 pb-5 text-sm text-zinc-300 sm:px-7 print:p-0">{note}</p>}
          </div>
          <section className={styles.panel} aria-labelledby="daily-supply">
            <h2 id="daily-supply">Daily supply</h2>
            <table>
              <thead>
                <tr><th>Date</th><th>Measured</th><th>Coverage</th><th>Promise</th></tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.date}>
                    <th scope="row"><time dateTime={day.date}>{dateLabel(day.date)}</time></th>
                    <td>{day.measuredHours === null ? "not enough data" : `${formatHours(day.measuredHours)} h`}</td>
                    <td>{Math.round(day.coverage * 100)}%</td>
                    <td>{minimum} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className={styles.panel} aria-labelledby="outage-log">
            <h2 id="outage-log">Outage log</h2>
            {outages.length ? (
              <table className={styles.outages}>
                <thead>
                  <tr><th>Start (WAT)</th><th>End (WAT)</th><th>Duration</th></tr>
                </thead>
                <tbody>
                  {outages.map((outage) => (
                    <tr key={outage.startMs}>
                      <td>
                        {edge(outage.startMs, outage.startUncertain)}
                        {outage.neighbourReports > 0 && (
                          <span className="mt-1 block text-xs text-zinc-400">
                            {outage.neighbourReports} {outage.neighbourReports === 1 ? "neighbour" : "neighbours"} reported
                          </span>
                        )}
                      </td>
                      <td>{outage.endMs === null ? "Period end (00:00)" : edge(outage.endMs, outage.endUncertain)}</td>
                      <td>{formatDuration(outage.durationMinutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-3 text-sm text-zinc-300">No outages recorded in this period.</p>
            )}
          </section>
          <section className={styles.panel} aria-labelledby="method">
            <h2 id="method">Methodology and limitations</h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
              Devices on charge sense grid power. Each minute, the majority of reporting sensors determines
              whether the power is on or off. Ties and quiet periods are left out. Each complete day needs
              at least {Math.round(MIN_DAY_COVERAGE * 100)}% coverage. The daily estimate scales the share of
              covered minutes with power to 24 hours. The verdict averages those daily estimates.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-400">
              <li>These measurements are independent evidence, not an official meter record.</li>
              <li>Sensing requires a battery and a Chromium browser such as Chrome or Edge. iPhones and iPads can only report manually. Desktops without a battery cannot sense power.</li>
              <li>A generator, inverter or solar supply can keep a socket on during an outage. The grid-only checklist and majority voting reduce this risk.</li>
              <li>If a battery dies during an outage, the missing minutes are left out. This can raise the measured average in the DisCo’s favour.</li>
            </ul>
          </section>
          <EvidenceForm
            key={feeder.slug}
            feederName={feeder.name} discoName={disco} band={feeder.band}
            verdict={verdict} sensorCount={confidence.sensorCount}
            coveragePct={Math.round(confidence.coverage * 100)}
            fromDate={dateLabel(first, true)} toDate={dateLabel(last, true)}
          />
        </main>
      </div>
    </div>
  );
}
