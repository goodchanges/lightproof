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
  const name = isDemo ? feederName.replace(/^DEMO\s+[—-]\s+/i, "") : feederName;
  const feeder = `${name} (${discoName})`;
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

// next/og bundles Geist. Keep Latin names and accents, replacing unavailable
// glyphs on the PNG only so it won't request remote emoji or fallback fonts.
export function shareCardName(name: string, isDemo = false): string {
  // next/og adds an extra gap after “LightProof” at a word break. Keep the
  // fixed, short DEMO title together and allow other names to wrap normally.
  const space = isDemo ? "\u00a0" : " ";
  return name.trim().replace(/\s+/gu, space).normalize("NFD")
    .replace(/[^ -~\u00a0-\u00ac\u00ae-\u00ff\u0300-\u0304\u0306-\u030c\u0323\u0327–—‘’“”…]+/gu, "…");
}

export function shareUrl(text: string, url: string): string {
  return `https://x.com/intent/tweet?${new URLSearchParams({ text, url })}`;
}
