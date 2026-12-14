"use client";

import SplitFlapText from "@/components/reactbits/SplitFlapText";
import type { MinuteState } from "@/lib/supply/types";

const faces = {
  on: { text: "LIGHT ON", color: "#87c7a5" },
  off: { text: "LIGHT GONE", color: "#cb8a7c" },
  unknown: { text: "UNKNOWN", color: "#d4d4d8" },
};

export function statusBoardFace(state: MinuteState): { text: string; color: string } {
  return faces[state];
}

export function StatusBoard({ state }: { state: MinuteState }) {
  const { text, color } = statusBoardFace(state);
  return (
    <div className="flex print:hidden">
      <SplitFlapText
        text={text} loop={false} intro={false} padTo={10} charset="alpha" align="left"
        flipDuration={0.1} stagger={0.05} tileColor="#17171c" tileRadius={5} glare={0.12}
        textColor={color} fontSize="clamp(18px, 7vw, 30px)" aria-hidden="true"
      />
    </div>
  );
}
