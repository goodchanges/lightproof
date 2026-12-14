import type { DiscoCode } from "./discos";

export function feederNameKey(name: string): string {
  return name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function feederSlug(disco: DiscoCode, name: string): string {
  const slug = feederNameKey(name).replace(/ /g, "-");
  return `${disco.toLowerCase()}-${slug}`;
}
