"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MINUTE_MS } from "@/lib/time";

const REFRESH_INTERVAL_MS = MINUTE_MS / 2;

export function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [router]);

  return null;
}
