import "server-only";
import { headers } from "next/headers";

export async function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const proto = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim();
  const local = host?.startsWith("localhost:") || host?.startsWith("127.0.0.1:");
  return `${proto === "http" || (!proto && local) ? "http" : "https"}://${host}`;
}
