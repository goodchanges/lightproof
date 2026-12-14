import { BAND_MINIMUM_HOURS } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import type { Verdict } from "@/lib/supply/types";
import type { Band } from "@/lib/types";

type ShareInput = {
  feederName: string;
  discoName: string;
  band: Band;
  verdict: Verdict;
  isDemo: boolean;
};

export function shareText({ feederName, discoName, band, verdict, isDemo }: ShareInput): string {
  const prefix = isDemo ? "DEMO: " : "";
  const feeder = `${feederName} (${discoName})`;
  if (verdict.kind === "insufficient" || verdict.averageHours === null) {
    return `${prefix}Tracking light on ${feeder} with LightProof. Add a sensor to help build the record.`;
  }

  const intro = `${prefix}${feeder} is Band ${band}:`;
  const minimum = BAND_MINIMUM_HOURS[band];
  const measured = `measured ${formatHours(verdict.averageHours)} h/day over ${verdict.sufficientDays} days`;
  return verdict.kind === "broken"
    ? `${intro} promised at least ${minimum} h of light a day, ${measured}. Independent proof by LightProof.`
    : `${intro} ${measured}, meeting the ${minimum} h promise. Tracked by LightProof.`;
}

export function shareUrl(text: string, url: string): string {
  return `https://x.com/intent/tweet?${new URLSearchParams({ text, url })}`;
}
