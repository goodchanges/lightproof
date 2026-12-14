import { z } from "zod";
import { BANDS } from "@/lib/bands";
import {
  BATCH_MAX,
  BATTERY_LEVEL_MAX,
  BATTERY_LEVEL_MIN,
  DEMO_FEEDER_DISCO,
  DEMO_FEEDER_NAME,
  FEEDER_NAME_MAX_LENGTH,
  FEEDER_NAME_MIN_LENGTH,
} from "@/lib/constants";
import { DISCOS } from "@/lib/discos";
import { feederNameKey } from "@/lib/feederName";

export const DiscoCodeSchema = z.enum(DISCOS.map(({ code }) => code));

export const ReadingInputSchema = z
  .object({
    clientSeq: z.int32().positive(),
    kind: z.enum(["change", "heartbeat", "pause", "resume"]),
    state: z.enum(["on", "off"]).nullable(),
    at: z.iso.datetime({ offset: true }),
    batteryLevel: z
      .number()
      .min(BATTERY_LEVEL_MIN)
      .max(BATTERY_LEVEL_MAX)
      .nullable(),
    simulated: z.boolean(),
  })
  .refine(({ kind, state }) => (kind === "pause") === (state === null), {
    message: "State must be null for pause and on or off otherwise",
    path: ["state"],
  });

export type ReadingInput = z.infer<typeof ReadingInputSchema>;

export const RegisterSensorSchema = z.union([
  z.strictObject({ demo: z.literal(true) }),
  z
    .strictObject({
      disco: DiscoCodeSchema,
      feederName: z
        .string()
        .trim()
        .min(FEEDER_NAME_MIN_LENGTH)
        .max(FEEDER_NAME_MAX_LENGTH),
      band: z.enum(BANDS),
    })
    .refine(
      ({ disco, feederName }) => {
        const key = feederNameKey(feederName);
        if (!key) return false;
        return disco !== DEMO_FEEDER_DISCO || key !== feederNameKey(DEMO_FEEDER_NAME);
      },
      { message: "Choose a non-demo feeder name", path: ["feederName"] },
    ),
]);

export type RegisterSensorInput = z.infer<typeof RegisterSensorSchema>;

export const ReadingsEnvelopeSchema = z.object({
  sensorId: z.uuid(),
  // One invalid item must not prevent the rest of the batch from uploading.
  readings: z.array(z.unknown()).nonempty().max(BATCH_MAX),
});

export const ReportSchema = z.object({
  feederSlug: z.string().trim().min(1).max(120),
  state: z.enum(["on", "off"]),
  deviceKey: z.uuid(),
});

export type ReportInput = z.infer<typeof ReportSchema>;
