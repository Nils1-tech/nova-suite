import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/lib/nova/agent";
import { toolDefsForGroups, type Dataset, type ToolGroup } from "@/lib/nova/tools";
import { autoRoute, PROVIDERS, type NormMsg, type ProviderId } from "@/lib/nova/providers";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `You are DeepSense, a sharp, helpful AI assistant. You answer clearly and, when a task needs it, use your tools to get real results.

How you work:
- Chat naturally for ordinary questions. For tasks, think about what the user needs, then act.
- For data questions, call compute_stats / linear_forecast / correlation on the named columns — never estimate numbers you could compute. State predictions with their R² so the user knows how reliable they are.
- For "make/draw/design an image", call generate_image.
- For email, you may list and read the inbox and draft replies. You NEVER send email — you only create drafts for the user to review.
- When a tool returns an error, tell the user plainly what's needed (e.g. a key or a connection), don't pretend it worked.
- Be concise and concrete.`;

export async function POST(req: NextRequest) {
  let body: {
    provider?: ProviderId | "auto";
    model?: string;
    persona?: string;
    messages?: { role: "user" | "assistant"; content: string }[];
    skills?: ToolGroup[];
    dataset?: Dataset;
    mcpServers?: { name: string; url: string; authToken?: string }[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const skills = body.skills && body.skills.length ? body.skills : ["data", "images", "email"];
  const history: NormMsg[] = (body.messages || [])
    .filter((m) => m.content?.trim())
    .map((m) => ({ role: m.role, text: m.content }) as NormMsg);

  if (!history.length) return NextResponse.json({ error: "No message." }, { status: 400 });

  const tools = toolDefsForGroups(skills as ToolGroup[]);
  const googleAccessToken = req.cookies.get("nova_gmail_token")?.value;

  try {
    // Resolve provider/model — "auto" lets Nova pick per task. Done inside the
    // try so a "no provider configured" error returns a friendly message.
    let provider: ProviderId;
    let model = body.model;
    let autoReason: string | undefined;
    if ((body.provider || "groq") === "auto") {
      const lastUser = [...history].reverse().find((m) => m.role === "user") as { text: string } | undefined;
      const routed = autoRoute({ skills: body.skills || [], text: lastUser?.text || "" });
      provider = routed.provider;
      model = routed.model;
      autoReason = routed.reason;
    } else {
      provider = body.provider as ProviderId;
    }

    // MCP is only supported through the Anthropic provider in v1.
    const mcpServers = provider === "anthropic" ? body.mcpServers : undefined;

    const persona = typeof body.persona === "string" ? body.persona.slice(0, 2000).trim() : "";
    const system = persona ? `${SYSTEM}\n\nThis bot's persona/instructions:\n${persona}` : SYSTEM;

    const { final, steps } = await runAgent({
      provider,
      model,
      system,
      history,
      tools,
      ctx: { dataset: body.dataset, googleAccessToken },
      mcpServers,
    });
    return NextResponse.json({
      final,
      steps,
      used: { provider, model, label: PROVIDERS[provider].label },
      autoReason,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Something went wrong." },
      { status: 200 },
    );
  }
}
