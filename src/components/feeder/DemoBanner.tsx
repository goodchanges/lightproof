import { DEMO_BANNER } from "@/lib/constants";

export function DemoBanner() {
  return (
    <p className="order-last flex w-full items-center justify-center gap-2 rounded-lg border border-amber-200/15 bg-amber-100/5 px-3 py-1.5 text-sm text-amber-200/90 sm:order-none sm:w-auto">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 5v6m0 2v2" />
      </svg>
      {DEMO_BANNER}
    </p>
  );
}
