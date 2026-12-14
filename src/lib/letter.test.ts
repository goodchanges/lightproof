import { expect, test } from "vitest";
import { buildComplaintLetter } from "./letter";

const input = {
  feederName: "Oak Road",
  discoName: "Ikeja Electric",
  band: "A" as const,
  bandMinimum: 20,
  averageHours: 11.44,
  sufficientDays: 5,
  coveragePct: 92,
  sensorCount: 3,
  fromDate: "07 Dec 2026",
  toDate: "13 Dec 2026",
  customer: {},
};

test("the Band A letter states the measured shortfall, method and requested remedies", () => {
  const { subject, paragraphs } = buildComplaintLetter(input);
  expect(subject).toBe("Complaint: Oak Road feeder below Band A minimum supply");
  const named = buildComplaintLetter({ ...input, feederName: "Oak Road Feeder" });
  expect([named.subject, ...named.paragraphs].join("\n")).not.toMatch(/feeder feeder/i);
  const close = buildComplaintLetter({ ...input, averageHours: 19.99 });
  expect(close.paragraphs.join("\n")).toContain("20.0 hours per day");
  expect(close.paragraphs.join("\n")).toContain("unrounded average falls below");
  expect(paragraphs[0]).toBe("To: Customer Care, Ikeja Electric");
  const text = paragraphs.join("\n");
  for (const phrase of [
    "at least 20 hours of supply per day", "11.4 hours per day", "5 days",
    input.fromDate, input.toDate, "independent device sensors", "92% of the time covered",
    "investigate", "reclassification", "compensation", "NERC Forum Office",
  ]) {
    expect(text).toContain(phrase);
  }
  expect(paragraphs.at(-1)).toBe(
    "These measurements are independent evidence, not an official meter record.",
  );
});

test("the letter cites no order numbers, amounts or deadlines", () => {
  const { subject, paragraphs } = buildComplaintLetter(input);
  const text = [subject, ...paragraphs].join("\n");
  expect(text).not.toMatch(/NERC\/\d{4}/);
  expect(text).not.toMatch(/₦|N\d/);
  expect(text).not.toMatch(/within \d+ (days|hours)/);
});

test("missing and whitespace-only customer fields leave blanks for five fields and the signature", () => {
  for (const customer of [{}, { name: "   ", account: "", address: "\t", phone: " ", date: "  " }]) {
    const text = buildComplaintLetter({ ...input, customer }).paragraphs.join("\n");
    expect(text.match(/________/g)).toHaveLength(6);
    expect(text).toContain("Yours faithfully,\n________");
    expect(text).not.toMatch(/undefined|null/);
  }
});

test("the customer signs immediately before the final disclaimer", () => {
  const { paragraphs } = buildComplaintLetter({ ...input, customer: { name: "  Ada Okafor  " } });
  expect(paragraphs.slice(-2)).toEqual([
    "Yours faithfully,\nAda Okafor",
    "These measurements are independent evidence, not an official meter record.",
  ]);
});

test("OTHER uses a plain recipient even if the display name changes", () => {
  const { paragraphs } = buildComplaintLetter({ ...input, discoCode: "OTHER", discoName: "Other" });
  expect(paragraphs[0]).toBe("To: Customer Care, your electricity distribution company");
  expect(buildComplaintLetter({ ...input, discoCode: "IE" }).paragraphs[0]).toBe(
    "To: Customer Care, Ikeja Electric",
  );
});

test("Band C uses its 12-hour minimum", () => {
  const letter = buildComplaintLetter({ ...input, band: "C", bandMinimum: 12 });
  expect(letter.subject).toContain("Band C");
  expect(letter.paragraphs.join("\n")).toContain("12 hours");
});

test("the method distinguishes 1 sensor from 3 sensors", () => {
  const single = buildComplaintLetter({ ...input, sensorCount: 1 }).paragraphs.join("\n");
  expect(single).toContain("1 sensor");
  expect(single).not.toContain("1 sensors");
  expect(buildComplaintLetter(input).paragraphs.join("\n")).toContain("3 sensors");
});
