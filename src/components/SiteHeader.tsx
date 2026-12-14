import Link from "next/link";
import { LightProofMark } from "./LightProofMark";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-b border-zinc-800 py-3 sm:py-4 print:hidden">
      <Link href="/" prefetch={false} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-base font-semibold tracking-tight text-zinc-100 sm:gap-2 sm:text-xl">
        <LightProofMark />
        LightProof
      </Link>
      <nav aria-label="Main" className="flex items-center gap-4 text-sm font-medium sm:gap-7">
        <Link className="inline-flex min-h-11 items-center rounded-md text-zinc-300 hover:text-white" href="/feeders" prefetch={false}>
          Feeders
        </Link>
        <Link className="inline-flex min-h-11 items-center rounded-xl border border-zinc-700 px-3 text-zinc-100 hover:bg-zinc-800 sm:px-4" href="/report" prefetch={false}>
          Report light
        </Link>
      </nav>
    </header>
  );
}
