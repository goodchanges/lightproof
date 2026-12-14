import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <div className="px-4 sm:px-8">
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-col items-center py-24 text-center sm:py-36">
        <p className="font-mono text-sm tracking-widest text-[#87c7a5]">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          We couldn&apos;t find that page.
        </h1>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-medium">
          <Link href="/" className="flex min-h-12 items-center rounded-xl bg-[#87c7a5] px-5 text-zinc-950 hover:bg-[#a1d5ba]">Home</Link>
          <Link href="/feeders" className="flex min-h-12 items-center rounded-xl border border-zinc-700 px-5 hover:bg-zinc-800">Find your feeder</Link>
        </div>
      </main>
    </div>
  );
}
