"use client";

import type { ReactNode } from "react";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

export function Spotlight({ children, step = false }: { children: ReactNode; step?: boolean }) {
  return (
    <SpotlightCard
      spotlightColor="rgba(135,199,165,0.30)" intensity={0.18} spotlightSize={step ? 220 : 320}
      borderGlow={0.5} theme="dark"
      data-spotlight={step ? "step" : "preview"}
      className={step ? "h-full rounded-2xl p-5 sm:p-6" : "rounded-2xl"}
    >
      {children}
    </SpotlightCard>
  );
}
