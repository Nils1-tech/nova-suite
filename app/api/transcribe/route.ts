import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE_URL = process.env.OPENAI_BASE_URL || "https://api.groq.com/openai/v1";
const KEY = process.env.OPENAI_API_KEY || "";
const MODEL = process.env.TRANSCRIBE_MODEL || "whisper-large-v3-turbo";
const MAX_BYTES = 25 * 1024 * 1024; // 25 MB (Groq free-tier limit)

export async function POST(req: Request) {
  if (!KEY) {
    return NextResponse.json(
      {
        error:
          "Transcriber isn't configured yet. Add OPENAI_API_KEY (a free Groq key works) to your environment. See .env.example.",
      },
      { status: 503 }
    );
  }

  let inForm: FormData;
  try {
    inForm = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = inForm.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please choose an audio or video file." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File is over 25 MB. Trim or compress the audio, then try again." },
      { status: 413 }
    );
  }

  const language = (inForm.get("language") || "").toString().trim();

  const out = new FormData();
  out.append("file", file, file.name || "audio.webm");
  out.append("model", MODEL);
  out.append("response_format", "json");
  if (language) out.append("language", language);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000);
    const res = await fetch(`${BASE_URL}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}` }, // do NOT set Content-Type — fetch sets the multipart boundary
      body: out,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Transcription failed (${res.status}).`, detail: detail.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json({ text: (data?.text ?? "").trim(), model: MODEL });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Request failed.";
    return NextResponse.json({ error: `Could not reach the transcription service. ${msg}` }, { status: 502 });
  }
}
