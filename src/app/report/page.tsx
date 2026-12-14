import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { ReportForm } from "@/components/report/ReportForm";

export const metadata: Metadata = { title: "Report power | LightProof" };

export default function ReportPage() {
  return (
    <div className="min-h-dvh flex-1 bg-zinc-950 px-4 pb-10 font-sans text-zinc-100 sm:px-8">
      <SiteHeader />
      <div className="mx-auto max-w-3xl">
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
