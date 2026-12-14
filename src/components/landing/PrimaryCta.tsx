"use client";

import Link from "next/link";
import StarBorder from "@/components/reactbits/StarBorder";
import { useMotionAllowed } from "./useMedia";

export function PrimaryCta() {
  const animate = useMotionAllowed();
  // StarBorder reads the motion preference only at mount.
  return (
    <StarBorder
      key={animate === false ? "still" : "active"}
      as={Link} href="/sensor" prefetch={false}
      backgroundColor="#87c7a5" textColor="#09090b" borderColor="rgba(255,255,255,0.35)" radius={12}
      color="#ffffff" trailColor="#ffffff" glow={0.8} duration={6} hover="brighten" clickPulse={!!animate}
      className="col-span-full min-h-14 gap-3! px-5! py-3! text-center text-base leading-snug! font-semibold! text-balance hover:brightness-110 focus-visible:outline-[#87c7a5]! sm:gap-5! sm:text-lg print:hidden"
    >
      Turn an old phone or laptop into a sensor
      <svg aria-hidden="true" width="21" height="21" className="shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16m-7-7 7 7-7 7" />
      </svg>
    </StarBorder>
  );
}
