import { expect, test } from "vitest";
import { BATCH_MAX, FEEDER_NAME_MAX_LENGTH } from "@/lib/constants";
import {
  ReadingInputSchema,
  ReadingsEnvelopeSchema,
  RegisterSensorSchema,
  ReportSchema,
} from "./schema";

const registration = { disco: "IE", feederName: "Ikoyi", band: "A" };
const sensorId = "e2a61559-20ec-4890-b61d-160819affe67";

test("RegisterSensorSchema accepts a demo registration", () => {
  expect(RegisterSensorSchema.parse({ demo: true })).toEqual({ demo: true });
});

test("RegisterSensorSchema rejects a short name after trimming", () => {
  expect(RegisterSensorSchema.safeParse({ ...registration, feederName: " a " }).success)
    .toBe(false);
});

test("RegisterSensorSchema rejects band F", () => {
  expect(RegisterSensorSchema.safeParse({ ...registration, band: "F" }).success)
    .toBe(false);
});

test("RegisterSensorSchema trims the feeder name", () => {
  expect(RegisterSensorSchema.parse({ ...registration, feederName: "  Ikoyi  " }))
    .toEqual(registration);
});

test("RegisterSensorSchema rejects unknown DisCos and oversized names", () => {
  expect(RegisterSensorSchema.safeParse({ ...registration, disco: "UNKNOWN" }).success)
    .toBe(false);
  const feederName = "x".repeat(FEEDER_NAME_MAX_LENGTH + 1);
  expect(RegisterSensorSchema.safeParse({ ...registration, feederName }).success)
    .toBe(false);
});

test("registration cannot create an empty feeder key", () => {
  const input = { ...registration, feederName: " --- " };
  expect(RegisterSensorSchema.safeParse(input).success).toBe(false);
});

test("the reserved DEMO key under OTHER requires explicit demo registration", () => {
  const input = { ...registration, disco: "OTHER", feederName: "Demo-LightProof TEST feeder" };
  expect(RegisterSensorSchema.safeParse(input).success).toBe(false);
});

test("ReadingsEnvelopeSchema rejects an empty batch", () => {
  expect(ReadingsEnvelopeSchema.safeParse({ sensorId, readings: [] }).success).toBe(false);
});

test("ReadingsEnvelopeSchema rejects 501 readings", () => {
  const readings = Array(BATCH_MAX + 1).fill(null);
  expect(ReadingsEnvelopeSchema.safeParse({ sensorId, readings }).success).toBe(false);
});

test("ReadingsEnvelopeSchema checks the UUID and leaves item validation to the classifier", () => {
  const readings = Array(BATCH_MAX).fill(null);
  expect(ReadingsEnvelopeSchema.safeParse({ sensorId, readings }).success).toBe(true);
  expect(ReadingsEnvelopeSchema.safeParse({ sensorId: "bad", readings }).success).toBe(false);
});

const pause = {
  clientSeq: 1,
  kind: "pause",
  state: null,
  at: "2026-12-15T11:00:00Z",
  batteryLevel: null,
  simulated: false,
};

test("ReadingInputSchema accepts a pause and both battery limits", () => {
  expect(ReadingInputSchema.parse(pause)).toEqual(pause);
  for (const batteryLevel of [0, 1]) {
    const reading = { ...pause, kind: "heartbeat", state: "on", batteryLevel };
    expect(ReadingInputSchema.parse(reading)).toEqual(reading);
  }
});

test("ReadingInputSchema rejects invalid sequences, dates, states and battery levels", () => {
  for (const patch of [
    { clientSeq: 0 }, { clientSeq: 1.5 }, { clientSeq: 2 ** 31 },
    { at: "yesterday" }, { at: "2026-02-30T00:00:00Z" },
    { state: undefined }, { kind: "resume" }, { simulated: "false" },
    { batteryLevel: -0.1 }, { batteryLevel: 1.1 },
  ]) {
    expect(ReadingInputSchema.safeParse({ ...pause, ...patch }).success).toBe(false);
  }
});

const report = { feederSlug: "ie-ikoyi", state: "off", deviceKey: sensorId };

test("ReportSchema accepts a valid report and trims the feeder slug", () => {
  expect(ReportSchema.parse({ ...report, feederSlug: "  ie-ikoyi  " })).toEqual(report);
  expect(ReportSchema.safeParse({ ...report, state: "on", feederSlug: "a".repeat(120) }).success)
    .toBe(true);
});

test("ReportSchema rejects a bad state", () => {
  expect(ReportSchema.safeParse({ ...report, state: "unknown" }).success).toBe(false);
});

test("ReportSchema rejects a non-UUID device key", () => {
  expect(ReportSchema.safeParse({ ...report, deviceKey: "invalid" }).success).toBe(false);
});

test("ReportSchema rejects empty and oversized slugs after trimming", () => {
  for (const feederSlug of ["", "   ", "a".repeat(121)]) {
    expect(ReportSchema.safeParse({ ...report, feederSlug }).success).toBe(false);
  }
});
