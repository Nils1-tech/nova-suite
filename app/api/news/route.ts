import { NextResponse } from "next/server";
import { getAggregatedNews } from "@/lib/rss";

// Revalidate the route every 15 minutes (ISR for route handlers).
export const revalidate = 900;

export async function GET() {
  const data = await getAggregatedNews();
  return NextResponse.json(data, {
    headers: {
      // Allow CDNs/browsers to cache; serve stale while revalidating.
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}
