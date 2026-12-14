import { RegisterSensorSchema } from "@/lib/readings/schema";
import { registerSensor } from "@/lib/server/sensors";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = RegisterSensorSchema.safeParse(body);
  if (!input.success) {
    return Response.json({ error: "Invalid sensor registration" }, { status: 400 });
  }

  try {
    const result = await registerSensor(input.data, request.headers.get("user-agent"));
    return Response.json(result, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Could not register sensor" }, { status: 500 });
  }
}
