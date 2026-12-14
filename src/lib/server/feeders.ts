import "server-only";
import { FEEDER_SEARCH_LIMIT } from "@/lib/constants";
import type { DiscoCode } from "@/lib/discos";
import { feederNameKey } from "@/lib/feederName";
import type { Band } from "@/lib/types";
import { getDb } from "./db";

export async function searchFeeders(
  disco?: DiscoCode,
  q?: string,
): Promise<{ slug: string; name: string; disco: DiscoCode; band: Band }[]> {
  let query = getDb()
    .from("feeders")
    .select("slug, name, disco, band")
    .eq("is_demo", false);
  if (disco) query = query.eq("disco", disco);
  if (q?.trim()) {
    const key = feederNameKey(q);
    if (!key) return [];
    query = query.like("name_key", `%${key}%`);
  }

  const { data, error } = await query.order("name").limit(FEEDER_SEARCH_LIMIT);
  if (error) throw error;
  return data;
}
