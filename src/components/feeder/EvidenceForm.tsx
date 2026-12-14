"use client";

import { useState } from "react";
import { MIN_SUFFICIENT_DAYS } from "@/lib/constants";
import { buildComplaintLetter, customerValue, type ComplaintInput } from "@/lib/letter";
import type { Verdict } from "@/lib/supply/types";

type Props = Pick<ComplaintInput,
  "feederName" | "discoName" | "discoCode" | "band" | "sensorCount" | "coveragePct" | "fromDate" | "toDate"
> & { verdict: Verdict };

const fields = [
  { key: "name", label: "Full name", type: "text" },
  { key: "account", label: "Account/meter number", type: "text" },
  { key: "address", label: "Address", type: "text" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "date", label: "Date", type: "date" },
] as const;

export function PrintButton() {
  return (
    <button
      type="button" onClick={() => window.print()}
      className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#87c7a5] px-4 text-sm font-medium text-zinc-950 hover:bg-[#a1d5ba] sm:px-5"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
      </svg>
      Download PDF
    </button>
  );
}

export function EvidenceForm({ verdict, ...facts }: Props) {
  const [customer, setCustomer] = useState<ComplaintInput["customer"]>({});
  const [copyStatus, setCopyStatus] = useState("");
  const { kind, averageHours, bandMinimum, sufficientDays } = verdict;
  const letter = kind === "broken" && averageHours !== null
    ? buildComplaintLetter({ ...facts, averageHours, bandMinimum, sufficientDays, customer })
    : null;

  async function copyLetter() {
    if (!letter) return;
    const [recipient, ...body] = letter.paragraphs;
    try {
      await navigator.clipboard.writeText([recipient, letter.subject, ...body].join("\n\n"));
      setCopyStatus("Letter copied.");
    } catch {
      setCopyStatus("Couldn’t copy. Select the letter below and copy it manually.");
    }
  }

  return (
    <>
      <section
        aria-labelledby="customer-details"
        className={`rounded-2xl border border-zinc-800 bg-[#111113] p-5 sm:p-7 ${letter ? "print:hidden" : ""}`}
      >
        <h2 id="customer-details" className="text-xl font-semibold tracking-tight">
          Customer details <span className="ml-1 text-sm font-normal text-zinc-400 print:hidden">Optional</span>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300 print:hidden">
          These details stay in your browser. They are never sent to LightProof.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map(({ key, label, type }) => (
            <label key={key} className={`min-w-0 text-sm text-zinc-300 ${key === "address" ? "sm:col-span-2" : ""}`}>
              {label}
              <input
                type={type} autoComplete="off" spellCheck={false}
                value={customer[key] ?? ""}
                onChange={(event) => {
                  setCustomer({ ...customer, [key]: event.target.value });
                  setCopyStatus("");
                }}
                className="mt-2 block min-h-12 w-full min-w-0 scroll-mt-36 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-base text-zinc-100 scheme-dark focus:border-[#87c7a5] print:hidden"
              />
              {/* For a broken promise, the printed letter already has all five fields. */}
              {!letter && <span className="hidden wrap-anywhere print:block">{customerValue(customer[key])}</span>}
            </label>
          ))}
        </div>
      </section>
      {letter ? (
        <section aria-labelledby="complaint-letter" className="rounded-2xl border border-zinc-800 bg-[#111113] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="complaint-letter" className="text-xl font-semibold tracking-tight">Complaint letter</h2>
            <button
              type="button" onClick={copyLetter}
              className="min-h-11 cursor-pointer rounded-xl border border-zinc-700 px-4 text-sm font-medium text-zinc-100 hover:bg-zinc-800 print:hidden"
            >
              Copy letter
            </button>
          </div>
          <p role="status" className="mt-2 text-sm text-[#87c7a5] empty:hidden print:hidden">{copyStatus}</p>
          <article className="mt-5 space-y-4 border-t border-zinc-800 pt-5 leading-relaxed wrap-anywhere text-zinc-300">
            <p>{letter.paragraphs[0]}</p>
            <h3 className="text-lg font-semibold text-zinc-100">{letter.subject}</h3>
            {letter.paragraphs.slice(1).map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line last:text-sm last:text-zinc-400">{paragraph}</p>
            ))}
          </article>
        </section>
      ) : (
        <p className="rounded-xl border border-zinc-800 px-5 py-4 leading-relaxed text-zinc-300">
          {kind === "kept"
            ? `The measured supply meets the Band ${facts.band} promise, so no complaint letter is offered.`
            : `There isn't enough data yet for a verdict (${sufficientDays} of ${MIN_SUFFICIENT_DAYS} full days), so no complaint letter is offered.`}
        </p>
      )}
    </>
  );
}
