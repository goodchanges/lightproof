"use client";

import { useCallback, useSyncExternalStore } from "react";

const serverSnapshot = () => null;

// null during SSR and hydration, then the live media preference.
export function useMedia(query: string) {
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, serverSnapshot);
}

export function useMotionAllowed() {
  return useMedia("screen and (prefers-reduced-motion: no-preference)");
}
