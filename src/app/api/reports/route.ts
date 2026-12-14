import { ReportSchema } from "@/lib/readings/schema";
import { insertReport } from "@/lib/server/reports";

export async function POST(request: Request) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  const body = await request.json().catch(() => null);
  const input = ReportSchema.safeParse(body);
  if (!input.success) {
    return Response.json({ error: "invalid" }, { status: 400, headers });
  }

  try {
    const nowMs = Date.now();
    const result = await insertReport(input.data, nowMs, (seconds) => {
      headers.set("Retry-After", String(seconds));
    });
    if (result === "not_found") {
      return Response.json({ error: result }, { status: 404, headers });
    }
    if (result === "cooldown") {
      return Response.json({ error: result }, { status: 429, headers });
    }
    headers.set("Date", new Date(nowMs).toUTCString());
    return Response.json({ ok: true }, { status: 201, headers });
  } catch {
    return Response.json({ error: "internal" }, { status: 500, headers });
  }
}
