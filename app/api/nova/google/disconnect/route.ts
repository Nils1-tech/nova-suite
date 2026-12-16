import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("nova_gmail_token", "", { httpOnly: true, maxAge: 0, path: "/" });
  void req;
  return res;
}
