import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AutoRefresh } from "@/components/feeder/AutoRefresh";
import { DayChart } from "@/components/feeder/DayChart";
import { DemoBanner } from "@/components/feeder/DemoBanner";
import { LiveStatus } from "@/components/feeder/LiveStatus";
import { OutageLog } from "@/components/feeder/OutageLog";
import { Timeline } from "@/components/feeder/Timeline";
import { VerdictCard } from "@/components/feeder/VerdictCard";
import { BAND_MINIMUM_HOURS } from "@/lib/constants";
import { discoName } from "@/lib/discos";
import { loadFeederView } from "@/lib/server/feeders";
import { siteUrl } from "@/lib/server/siteUrl";
import { shareText, shareUrl } from "@/lib/share";
import { lagosClock } from "@/lib/time";

export const dynamic = "force-dynamic";

// Share one snapshot between metadata and page rendering within this request.
const loadPage = cache(async (slug: string) => {
  const nowMs = Date.now();
  const view = await loadFeederView(slug, nowMs);
  if (!view) notFound();
  return { ...view, nowMs };
});

export async function generateMetadata({ params }: PageProps<"/feeder/[slug]">): Promise<Metadata> {
  const { feeder } = await loadPage((await params).slug);
  return {
    title: `${feeder.name} | LightProof`,
    description: `Power status, daily supply and recorded outages for ${feeder.name}.`,
  };
}

function Actions({ slug, intent }: { slug: string; intent: string }) {
  const secondary = "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-zinc-700 px-2 text-center text-[13px] text-zinc-200 hover:bg-zinc-800 sm:gap-2 sm:px-5 sm:text-sm";
  return (
    <nav aria-label="Feeder actions" className="grid grid-cols-2 gap-3 text-sm font-medium sm:flex">
      <a className={secondary} href={intent} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
          <path d="M1 1h5.6l4.6 6.2L16.7 1H19l-6.7 7.5L19.8 19h-5.6l-5-6.9L3 19H.7L8 10.8 1 1zm3.1 1.6 11 14.8h1.7L5.9 2.6z" />
        </svg>
        Share on X
      </a>
      <Link
        href={`/feeder/${slug}/evidence`} prefetch={false}
        className="order-first col-span-full flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#87c7a5] px-5 text-zinc-950 hover:bg-[#a1d5ba] sm:order-none"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6" />
        </svg>
        Get evidence pack
      </Link>
      <Link className={secondary} href="/sensor" prefetch={false}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6">
          <path d="M8 1v14M1 8h14" />
        </svg>
        Add a sensor here
      </Link>
    </nav>
  );
}

export default async function FeederPage({ params }: PageProps<"/feeder/[slug]">) {
  const { feeder, supply, bandMismatch, nowMs, reports, outages } = await loadPage((await params).slug);
  const promise = BAND_MINIMUM_HOURS[feeder.band];
  const text = shareText({
    feederName: feeder.name,
    discoName: discoName(feeder.disco),
    band: feeder.band,
    verdict: supply.verdict,
    isDemo: feeder.isDemo,
  });
  const intent = shareUrl(text, `${await siteUrl()}/feeder/${feeder.slug}`);

  return (
    <div className="min-h-dvh flex-1 bg-zinc-950 px-4 pb-10 font-sans text-zinc-100 sm:px-8">
      <AutoRefresh />
      <div className="mx-auto max-w-6xl">
        <SiteHeader />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {feeder.isDemo && <DemoBanner />}
          <p className="ml-auto text-xs text-zinc-400 tabular-nums sm:text-sm">
            Updated {lagosClock(nowMs)} WAT
          </p>
        </div>
        <main>
          <div className="flex flex-col gap-4 pt-4 pb-6 sm:flex-row sm:items-center sm:justify-between sm:pb-8">
            <div className="min-w-0">
              <h1 className="text-[1.65rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere sm:text-4xl">
                {feeder.name}
              </h1>
              <p className="mt-2 text-sm text-zinc-400 sm:text-base">
                {discoName(feeder.disco)} <span className="px-1">·</span>{" "}
                <span className="text-zinc-300">Band {feeder.band} promises at least {promise} h/day</span>
              </p>
            </div>
            <LiveStatus now={supply.now} />
          </div>
          <div className="grid divide-y divide-zinc-800 rounded-2xl border border-zinc-800 bg-[#111113] lg:grid-cols-[2fr_3fr] lg:divide-x lg:divide-y-0">
            <VerdictCard animate verdict={supply.verdict} confidence={supply.confidence} bandMismatch={bandMismatch} />
            <DayChart days={supply.days} bandMinimum={promise} />
          </div>
          <div className="my-4 grid gap-4 sm:my-5 sm:gap-5 lg:grid-cols-2">
            <Timeline
              nowMs={nowMs}
              today={supply.today}
              yesterday={supply.days[supply.days.length - 1]}
              reports={reports}
              quietTimes={supply.quietWhileOff.map(({ atMs }) => atMs)}
            />
            <OutageLog outages={outages} />
          </div>
          <Actions slug={feeder.slug} intent={intent} />
          <p className="mt-6 text-xs leading-relaxed text-zinc-400">
            All times in WAT. Measurements are independent evidence, not an official meter record.
          </p>
        </main>
      </div>
    </div>
  );
}
