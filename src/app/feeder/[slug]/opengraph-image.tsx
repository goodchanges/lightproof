import { cardSize, shareCard } from "@/components/ShareCard";
import { loadFeederView } from "@/lib/server/feeders";

export const dynamic = "force-dynamic";
export const alt = "LightProof — feeder supply compared with its band promise";
export const size = cardSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return shareCard(await loadFeederView(slug, Date.now()));
}
