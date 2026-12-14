import { DiscoCodeSchema } from "@/lib/readings/schema";
import { searchFeeders } from "@/lib/server/feeders";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const disco = DiscoCodeSchema.optional().safeParse(params.get("disco") || undefined);
  if (!disco.success) {
    return Response.json({ error: "Invalid DisCo" }, { status: 400 });
  }

  try {
    const feeders = await searchFeeders(disco.data, params.get("q") ?? undefined);
    return Response.json(feeders);
  } catch {
    return Response.json({ error: "Could not search feeders" }, { status: 500 });
  }
}
