import { cardSize, shareCard } from "@/components/ShareCard";

export const alt = "LightProof — You pay for 20 hours. Prove what you got.";
export const size = cardSize;
export const contentType = "image/png";

export default function Image() {
  return shareCard();
}
