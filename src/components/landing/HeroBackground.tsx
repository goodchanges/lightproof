"use client";

import Threads from "@/components/reactbits/Threads";
import { useMedia, useMotionAllowed } from "./useMedia";

export function HeroBackground() {
  const wide = useMedia("(min-width: 640px)");
  const animate = useMotionAllowed();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-zinc-950 print:hidden">
      {animate && wide !== null && (
        <Threads
          color="#87c7a5" accentColor="#cb8a7c" enableMouseInteraction={false}
          amplitude={1.1} distance={0.3} thickness={0.5} speed={0.35} angle={-12}
          brightness={1} opacity={0.6} lineCount={wide ? 64 : 36}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/30 via-zinc-950/80 to-zinc-950 lg:bg-gradient-to-r lg:from-zinc-950 lg:via-zinc-950/75 lg:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-zinc-950" />
    </div>
  );
}
