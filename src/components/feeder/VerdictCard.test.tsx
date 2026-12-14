import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { formatHours } from "@/lib/format";
import { VerdictCard } from "./VerdictCard";

const props = {
  verdict: { kind: "broken", averageHours: 13.74, sufficientDays: 7, bandMinimum: 20 },
  confidence: { sensorCount: 3, coverage: 1, mostlySingleSensor: false },
  bandMismatch: false,
} as const;

test("the default verdict is static and prints the original formatted value", () => {
  const html = renderToStaticMarkup(<VerdictCard {...props} />);
  expect(html).toBe(renderToStaticMarkup(<VerdictCard {...props} animate={false} />));
  expect(html.match(/<strong[^>]*>(.*?)<\/strong>/)?.[1]).toBe(formatHours(props.verdict.averageHours));
  expect(html).not.toContain('aria-hidden="true"');
});

test("an animated verdict exposes the same formatted value to screen readers", () => {
  const html = renderToStaticMarkup(<VerdictCard {...props} animate />);
  expect(html).toContain('<span class="sr-only">13.7</span>');
});
