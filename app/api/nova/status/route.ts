import { NextRequest, NextResponse } from "next/server";
import { listProviderStatus } from "@/lib/nova/providers";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  return NextResponse.json({
    providers: listProviderStatus(),
    imageConfigured: !!process.env.OPENAI_API_KEY,
    googleConfigured: !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET,
    gmailConnected: !!req.cookies.get("nova_gmail_token")?.value,
  });
}
