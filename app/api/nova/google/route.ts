import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// Start Google OAuth (Gmail read + compose drafts).
export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  if (!clientId) {
    return NextResponse.redirect(`${origin}/workspace?email_error=not_configured`);
  }
  const redirectUri = `${origin}/api/nova/google/callback`;
  const scope = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.compose",
  ].join(" ");
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope,
      access_type: "offline",
      prompt: "consent",
    }).toString();
  return NextResponse.redirect(url);
}
