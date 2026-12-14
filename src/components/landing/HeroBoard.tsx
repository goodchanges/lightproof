"use client";

import Link from "next/link";
import ElectricBorder from "@/components/reactbits/ElectricBorder";
import SplitFlapText from "@/components/reactbits/SplitFlapText";
import { useMotionAllowed } from "./useMedia";

const words = ["LIGHT ON", "LIGHT GONE", "PROOF READY"];

export function HeroBoard() {
  const animate = useMotionAllowed();
  const panel = (
    <div className="rounded-[24px] bg-[#0d0d10] p-5 ring-1 ring-inset ring-[#87c7a5]/30 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tracking-widest text-zinc-400 uppercase">
        <span>Feeder status</span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#87c7a5] motion-safe:animate-pulse" />
          illustration
        </span>
      </div>
      <div className="flex justify-center py-7 sm:py-10">
        <SplitFlapText
          words={words} padTo={11} charset="alpha" align="left"
          {...(!animate && { text: words[0], intro: false, loop: false })}
          flipDuration={0.1} stagger={0.045} cycleDelay={2600}
          tileColor="#17171c" textColor="#f4f4f5" tileRadius={6} glare={0.15} tileStyle="board"
          fontSize="clamp(18px, 6.2vw, 40px)" gap="clamp(3px, 0.7vw, 6px)" aria-hidden="true"
        />
        <span className="sr-only">Illustration: a feeder board switching between light on, light gone and proof ready.</span>
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-2 border-t border-zinc-800 pt-3 text-sm text-zinc-400">
        Every feeder page has a live board.{" "}
        <Link href="/feeder/demo" prefetch={false} className="inline-flex min-h-11 items-center rounded-md font-medium text-[#87c7a5] hover:underline">See the demo feeder →</Link>
      </p>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-lg min-w-0 print:hidden">
      {animate ? (
        <ElectricBorder
          color="#87c7a5" speed={0.6} chaos={0.35} strands={2}
          intensity={0.6} glow={0.5} borderRadius={24} interactive={false}
        >
          {panel}
        </ElectricBorder>
      ) : panel}
    </div>
  );
}
