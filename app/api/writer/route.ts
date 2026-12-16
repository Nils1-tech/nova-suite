import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE_URL = process.env.OPENAI_BASE_URL || "https://api.groq.com/openai/v1";
const MODEL = process.env.OPENAI_MODEL || "openai/gpt-oss-20b";
const KEY = process.env.OPENAI_API_KEY || "";

type Body = {
  topic?: string;
  type?: string;
  tone?: string;
  length?: string;
  language?: string;
};

export async function POST(req: Request) {
  if (!KEY) {
    return NextResponse.json(
      {
        error:
          "AI Writer isn't configured yet. Add OPENAI_API_KEY (a free Groq key works) to your environment. See .env.example.",
      },
      { status: 503 }
    );
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const topic = (body.topic || "").trim();
  if (!topic) {
    return NextResponse.json({ error: "Please describe what to write." }, { status: 400 });
  }

  const type = body.type || "email";
  const tone = body.tone || "professional";
  const length = body.length || "medium";
  const language = body.language || "English";

  const system = [
    "You are an expert writing assistant.",
    "Write clean, ready-to-use copy with no preamble, no meta commentary, and no markdown fences.",
    "Do not invent specific facts, names, prices, or statistics; use neutral placeholders like [NAME] or [PRICE] when details are missing.",
    `Write in ${language}.`,
  ].join(" ");

  const user = [
    `Write a ${length} ${type} in a ${tone} tone.`,
    `Topic / brief: ${topic}`,
  ].join("\n");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.7,
        max_tokens: 1200,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Model request failed (${res.status}).`, detail: detail.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const text: string =
      data?.choices?.[0]?.message?.content?.trim() || "(No content returned.)";
    return NextResponse.json({ text, model: MODEL });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Request failed.";
    return NextResponse.json({ error: `Could not reach the model. ${msg}` }, { status: 502 });
  }
}
