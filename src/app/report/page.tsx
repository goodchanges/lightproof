import type { Metadata } from "next";
import Link from "next/link";
import { ReportForm } from "@/components/report/ReportForm";

export const metadata: Metadata = { title: "Report power | LightProof" };

export default function ReportPage() {
  return (
    <div className="min-h-dvh flex-1 bg-zinc-950 px-4 pb-10 font-sans text-zinc-100 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between border-b border-zinc-800 py-4 sm:py-6">
          <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-200">
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
              <path d="M4 17a12 12 0 1 1 24 0" stroke="#87c7a5" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M3 22h7l4-11 4 16 4-10 2 5h5" stroke="#87c7a5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            LightProof
          </div>
          <Link href="/feeders" prefetch={false} className="py-2 text-sm text-zinc-300 hover:text-[#87c7a5]">
            View feeders →
          </Link>
        </header>
        <main className="pt-7 sm:pt-12">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Report power</h1>
          <p className="mt-2 leading-relaxed text-balance text-zinc-400">
            Choose your feeder and tap what just happened.
          </p>
          <ReportForm />
        </main>
      </div>
    </div>
  );
}
