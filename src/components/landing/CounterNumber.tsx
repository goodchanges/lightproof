"use client";

import CountUp from "@/components/reactbits/CountUp";
import { useMotionAllowed } from "./useMedia";

type CounterProps = { value: number; decimals: 0 | 1 };

export function CounterNumber({ value, decimals }: CounterProps) {
  const text = value.toFixed(decimals);
  if (value === 0) return text;
  return <AnimatedNumber value={value} decimals={decimals} text={text} duration={1.6} />;
}

export function AnimatedNumber({ value, decimals, text, duration }: CounterProps & { text: string; duration: number }) {
  const animate = useMotionAllowed();
  return (
    <>
      <span aria-hidden="true" className="count-value" data-size={text}>
        {animate ? <CountUp to={value} decimals={decimals} duration={duration} trigger="view" /> : <span>{text}</span>}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
