import { classifyReadings } from "@/lib/readings/accept";
import { ReadingsEnvelopeSchema } from "@/lib/readings/schema";
import { getSensorAuth, insertReadings, touchSensor } from "@/lib/server/sensors";
import { tokenMatches } from "@/lib/server/tokens";

function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const envelope = ReadingsEnvelopeSchema.safeParse(body);
  if (!envelope.success) {
    return Response.json({ error: "Invalid readings envelope" }, { status: 400 });
  }

  const auth = request.headers.get("authorization");
  const token = auth?.match(/^Bearer +(\S+)$/i)?.[1];
  if (!token) return unauthorized();

  try {
    const { sensorId, readings } = envelope.data;
    const sensor = await getSensorAuth(sensorId);
    if (!sensor || !tokenMatches(token, sensor.tokenHash)) return unauthorized();

    const nowMs = Date.now();
    const { accepted, rejected } = classifyReadings(readings, {
      nowMs,
      sensorCreatedMs: sensor.createdMs,
      feederIsDemo: sensor.feederIsDemo,
    });
    const { inserted } = await insertReadings(sensor.id, accepted);
    await touchSensor(sensor.id, nowMs);

    return Response.json({
      accepted: inserted,
      duplicates: accepted.length - inserted,
      rejected: rejected.length,
    });
  } catch {
    return Response.json({ error: "Could not save readings" }, { status: 500 });
  }
}
