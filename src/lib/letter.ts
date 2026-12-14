import type { DiscoCode } from "@/lib/discos";
import { formatHours } from "@/lib/format";
import type { Band } from "@/lib/types";

export type ComplaintInput = {
  feederName: string;
  discoName: string;
  discoCode?: DiscoCode;
  band: Band;
  bandMinimum: number;
  averageHours: number;
  sufficientDays: number;
  coveragePct: number;
  sensorCount: number;
  fromDate: string;
  toDate: string;
  customer: {
    name?: string;
    account?: string;
    address?: string;
    phone?: string;
    date?: string;
  };
};

export function customerValue(value?: string): string {
  return value?.trim() || "________";
}

export function roundingNote(averageHours: number, minimum: number): string {
  if (averageHours < minimum && formatHours(averageHours) === formatHours(minimum)) {
    return "The unrounded average falls below the band minimum, even though the figures look equal after rounding.";
  }
  return "";
}

export function buildComplaintLetter(input: ComplaintInput): { subject: string; paragraphs: string[] } {
  const {
    feederName, discoName, band, bandMinimum, averageHours, sufficientDays,
    coveragePct, sensorCount, fromDate, toDate, customer,
  } = input;
  const feeder = /\bfeeder$/i.test(feederName.trim()) ? feederName.trim() : `${feederName.trim()} feeder`;
  const note = roundingNote(averageHours, bandMinimum);
  const recipient = input.discoCode === "OTHER" ? "your electricity distribution company" : discoName;
  const details = [
    `Full name: ${customerValue(customer.name)}`,
    `Account/meter number: ${customerValue(customer.account)}`,
    `Address: ${customerValue(customer.address)}`,
    `Phone: ${customerValue(customer.phone)}`,
    `Date: ${customerValue(customer.date)}`,
  ].join("\n");

  return {
    subject: `Complaint: ${feeder} below Band ${band} minimum supply`,
    paragraphs: [
      `To: Customer Care, ${recipient}`,
      details,
      "Dear Customer Care Team,",
      `I am writing about the electricity supply on the ${feeder}. Band ${band} promises at least ${bandMinimum} hours of supply per day.`,
      `Between ${fromDate} and ${toDate}, the measured average was ${formatHours(averageHours)} hours per day over ${sufficientDays} days with sufficient coverage.${note ? ` ${note}` : ""}`,
      `The measurements come from independent device sensors that monitor power while plugged in. The record includes ${sensorCount} ${sensorCount === 1 ? "sensor" : "sensors"}, with ${coveragePct}% of the time covered. The calculation excludes minutes without a known power state.`,
      `Please investigate the shortfall and provide supply that meets the Band ${band} minimum. If the feeder does not meet that minimum, I request its reclassification. Please also provide any compensation due under NERC rules.`,
      "If this complaint remains unresolved, I intend to escalate it to the NERC Forum Office.",
      "Thank you for your attention to this complaint.",
      `Yours faithfully,\n${customerValue(customer.name)}`,
      "These measurements are independent evidence, not an official meter record.",
    ],
  };
}
