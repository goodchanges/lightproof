import { ImageResponse } from "next/og";
import { LightProofMark } from "@/components/LightProofMark";
import { BAND_MINIMUM_HOURS, DEMO_BANNER } from "@/lib/constants";
import { discoName } from "@/lib/discos";
import { formatHours } from "@/lib/format";
import type { FeederView } from "@/lib/server/feeders";

const mint = "#87c7a5";
const muted = "#b4b4bc";
export const cardSize = { width: 1200, height: 630 };

// next/og bundles Geist. Keep Latin names and accents, replacing unavailable
// glyphs on the PNG only so it won't request remote emoji or fallback fonts.
function cardName(name: string) {
  return name.normalize("NFD")
    .replace(/[^ -~\u00a0-\u00ac\u00ae-\u00ff\u0300-\u0304\u0306-\u030c\u0323\u0327–—‘’“”…]+/gu, "…");
}

function FeederDetails({ feeder, supply }: FeederView) {
  const { verdict, confidence } = supply;
  const { sensorCount, coverage } = confidence;
  return (
    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center" }}>
      <div style={{
        display: "block", width: "100%", fontSize: 72, lineHeight: 1.08, letterSpacing: -3,
        wordBreak: "break-word", lineClamp: 2, overflow: "hidden",
      }}>
        {cardName(feeder.name)}
      </div>
      <div style={{ fontSize: 34, color: muted, marginTop: 14 }}>
        {`${discoName(feeder.disco)} · Band ${feeder.band}`}
      </div>
      <div style={{ display: "flex", flexDirection: "column", borderTop: "2px solid #323237", marginTop: 36, paddingTop: 32 }}>
        {verdict.kind === "insufficient" || verdict.averageHours === null ? (
          <div style={{ fontSize: 54, letterSpacing: -2 }}>Not enough data yet</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 56, letterSpacing: -2 }}>
              <span>{`Promise: ${BAND_MINIMUM_HOURS[feeder.band]} h`}</span>
              <span style={{ margin: "0 18px", color: muted }}>·</span>
              <span>Measured:</span>
              <span style={{ marginLeft: 12, color: verdict.kind === "broken" ? "#cb8a7c" : mint }}>
                {`${formatHours(verdict.averageHours)} h/day`}
              </span>
            </div>
            <div style={{ fontSize: 32, color: muted, marginTop: 12 }}>
              {`${verdict.sufficientDays} days · ${sensorCount} ${sensorCount === 1 ? "sensor" : "sensors"} · ${Math.round(coverage * 100)}% covered`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function shareCard(view: FeederView | null = null) {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", width: "100%", height: "100%",
      backgroundColor: "#0a0a0b", color: "#fafafa",
    }}>
      {view?.feeder.isDemo && (
        <div style={{
          display: "flex", justifyContent: "center", padding: "12px 0", fontSize: 26,
          letterSpacing: 3, backgroundColor: "#fcd98d", color: "#191308",
        }}>
          {DEMO_BANNER.toUpperCase()}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "42px 64px" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 38, letterSpacing: -1.5 }}>
          <LightProofMark size={54} />
          <span style={{ marginLeft: 14 }}>LightProof</span>
          <svg width="330" height="60" viewBox="0 0 330 60" style={{ marginLeft: "auto" }} fill="none">
            <path d="M0 32h330" stroke="#343438" strokeWidth="2" strokeDasharray="4 8" />
            <path d="M90 32h58l11-13 10 26 13-39 13 48 10-31 7 9h106" stroke={mint} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="320" cy="32" r="6" fill={mint} />
          </svg>
        </div>
        {view ? <FeederDetails {...view} /> : (
          <div style={{
            display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center",
            fontSize: 100, letterSpacing: -5, lineHeight: 1.12,
          }}>
            <span>You pay for 20 hours.</span>
            <span style={{ color: mint }}>Prove what you got.</span>
          </div>
        )}
      </div>
    </div>,
    cardSize,
  );
}
