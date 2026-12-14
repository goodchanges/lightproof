"use client";

import { AnimatedNumber } from "@/components/landing/CounterNumber";
import { formatHours } from "@/lib/format";

export function VerdictNumber({ averageHours }: { averageHours: number }) {
  const text = formatHours(averageHours);
  return <AnimatedNumber value={Number(text)} text={text} decimals={1} duration={1.2} />;
}
