import Anthropic from "@anthropic-ai/sdk";

/* ---------------------------------------------------------------------------
   Nova provider layer — one brain, swappable.
   Normalizes chat + tool-calling across Anthropic (Claude) and any
   OpenAI-compatible API (Groq, OpenAI). Pick the provider per task.
--------------------------------------------------------------------------- */

export type ProviderId = "anthropic" | "groq" | "openai";

export type ToolDef = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>; // JSON schema
};

export type ToolCall = { id: string; name: string; input: Record<string, unknown> };

export type NormMsg =
  | { role: "user"; text: string }
  | { role: "assistant"; text?: string; toolCalls?: ToolCall[]; raw?: unknown }
  | { role: "tool"; toolCallId: string; name: string; content: string };

export type ModelResult = { text: string; toolCalls: ToolCall[]; raw?: unknown };

type ProviderConfig = {
  id: ProviderId;
  label: string;
  kind: "anthropic" | "openai";
  keyEnv: string;
  baseURL?: string;
  defaultModel: string;
  models: { id: string; label: string }[];
};

export const PROVIDERS: Record<ProviderId, ProviderConfig> = {
  anthropic: {
    id: "anthropic",
    label: "Claude",
    kind: "anthropic",
    keyEnv: "ANTHROPIC_API_KEY",
    defaultModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    models: [
      { id: "claude-opus-5-5", label: "Claude Opus 5.5 (smartest)" },
      { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (balanced)" },
      { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (fast)" },
    ],
  },
  groq: {
    id: "groq",
    label: "Groq (free)",
    kind: "openai",
    keyEnv: "GROQ_API_KEY",
    baseURL: "https://api.groq.com/openai/v1",
    defaultModel: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B (fastest)" },
      { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B" },
    ],
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    kind: "openai",
    keyEnv: "OPENAI_API_KEY",
    baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    defaultModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o mini (cheap)" },
    ],
  },
};

export function providerConfigured(id: ProviderId): boolean {
  return !!process.env[PROVIDERS[id].keyEnv];
}

export function listProviderStatus() {
  return (Object.keys(PROVIDERS) as ProviderId[]).map((id) => ({
    id,
    label: PROVIDERS[id].label,
    configured: providerConfigured(id),
    defaultModel: PROVIDERS[id].defaultModel,
    models: PROVIDERS[id].models,
  }));
}

/* ----------------------------- Anthropic path ---------------------------- */

function buildAnthropicMessages(msgs: NormMsg[]): Anthropic.MessageParam[] {
  const out: Anthropic.MessageParam[] = [];
  for (const m of msgs) {
    if (m.role === "user") {
      out.push({ role: "user", content: [{ type: "text", text: m.text }] });
    } else if (m.role === "assistant") {
      if (m.raw) {
        out.push({ role: "assistant", content: m.raw as Anthropic.ContentBlockParam[] });
      } else {
        const content: Anthropic.ContentBlockParam[] = [];
        if (m.text) content.push({ type: "text", text: m.text });
        for (const tc of m.toolCalls || [])
          content.push({ type: "tool_use", id: tc.id, name: tc.name, input: tc.input });
        out.push({ role: "assistant", content });
      }
    } else {
      // tool result — merge into the previous user message if it also holds tool results
      const block: Anthropic.ContentBlockParam = {
        type: "tool_result",
        tool_use_id: m.toolCallId,
        content: m.content,
      };
      const last = out[out.length - 1];
      if (last && last.role === "user" && Array.isArray(last.content) &&
          (last.content as Anthropic.ContentBlockParam[]).every((b) => b.type === "tool_result")) {
        (last.content as Anthropic.ContentBlockParam[]).push(block);
      } else {
        out.push({ role: "user", content: [block] });
      }
    }
  }
  return out;
}

async function runAnthropic(
  model: string,
  system: string,
  msgs: NormMsg[],
  tools: ToolDef[],
  mcpServers?: { name: string; url: string; authToken?: string }[],
): Promise<ModelResult> {
  const client = new Anthropic();
  const useMcp = mcpServers && mcpServers.length > 0;
  const req: Record<string, unknown> = {
    model,
    max_tokens: 4096,
    system,
    messages: buildAnthropicMessages(msgs),
    tools: [
      ...tools.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: t.input_schema,
      })),
      ...(useMcp
        ? mcpServers!.map((s) => ({ type: "mcp_toolset", mcp_server_name: s.name }))
        : []),
    ],
  };
  if (useMcp) {
    req.mcp_servers = mcpServers!.map((s) => ({
      type: "url",
      url: s.url,
      name: s.name,
      ...(s.authToken ? { authorization_token: s.authToken } : {}),
    }));
    req.betas = ["mcp-client-2025-11-20"];
  }

  const resp = useMcp
    ? await (client as Anthropic).beta.messages.create(req as never)
    : await client.messages.create(req as never);

  const content = (resp as Anthropic.Message).content;
  let text = "";
  const toolCalls: ToolCall[] = [];
  for (const block of content) {
    if (block.type === "text") text += block.text;
    else if (block.type === "tool_use")
      toolCalls.push({ id: block.id, name: block.name, input: block.input as Record<string, unknown> });
  }
  return { text, toolCalls, raw: content };
}

/* --------------------------- OpenAI-compatible --------------------------- */

function buildOpenAIMessages(system: string, msgs: NormMsg[]) {
  const out: Record<string, unknown>[] = [{ role: "system", content: system }];
  for (const m of msgs) {
    if (m.role === "user") out.push({ role: "user", content: m.text });
    else if (m.role === "assistant") {
      const msg: Record<string, unknown> = { role: "assistant", content: m.text || "" };
      if (m.toolCalls && m.toolCalls.length)
        msg.tool_calls = m.toolCalls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: { name: tc.name, arguments: JSON.stringify(tc.input) },
        }));
      out.push(msg);
    } else {
      out.push({ role: "tool", tool_call_id: m.toolCallId, content: m.content });
    }
  }
  return out;
}

async function runOpenAICompatible(
  cfg: ProviderConfig,
  model: string,
  system: string,
  msgs: NormMsg[],
  tools: ToolDef[],
): Promise<ModelResult> {
  const key = process.env[cfg.keyEnv];
  const body: Record<string, unknown> = {
    model,
    max_tokens: 4096,
    messages: buildOpenAIMessages(system, msgs),
  };
  if (tools.length)
    body.tools = tools.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: t.input_schema },
    }));

  const r = await fetch(`${cfg.baseURL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const errText = await r.text();
    throw new Error(`${cfg.label} API error ${r.status}: ${errText.slice(0, 300)}`);
  }
  const data = await r.json();
  const msg = data.choices?.[0]?.message || {};
  const toolCalls: ToolCall[] = (msg.tool_calls || []).map((tc: Record<string, { name: string; arguments: string }> & { id: string }) => {
    let input: Record<string, unknown> = {};
    try {
      input = JSON.parse(tc.function.arguments || "{}");
    } catch {
      input = {};
    }
    return { id: tc.id, name: tc.function.name, input };
  });
  return { text: msg.content || "", toolCalls };
}

/* --------------------------------- entry --------------------------------- */

// Gated test responder — proves the agent loop/tools without any external host.
// A user turn may contain a directive like: [[tool:compute_stats column=Sales]]
function runMock(messages: NormMsg[]): ModelResult {
  const last = messages[messages.length - 1];
  if (last && last.role === "tool") {
    return { text: `Done. Result from ${last.name}: ${last.content}`, toolCalls: [] };
  }
  const lastUser = [...messages].reverse().find((m) => m.role === "user") as
    | { role: "user"; text: string }
    | undefined;
  const m = lastUser?.text.match(/\[\[tool:(\w+)\s*(.*?)\]\]/);
  if (m) {
    const name = m[1];
    const input: Record<string, unknown> = {};
    for (const pair of m[2].trim().split(/\s+/).filter(Boolean)) {
      const [k, v] = pair.split("=");
      input[k] = /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
    }
    return { text: "", toolCalls: [{ id: `mock_${Date.now()}`, name, input }] };
  }
  return { text: "Mock reply: " + (lastUser?.text || ""), toolCalls: [] };
}

export async function runModel(opts: {
  provider: ProviderId;
  model?: string;
  system: string;
  messages: NormMsg[];
  tools: ToolDef[];
  mcpServers?: { name: string; url: string; authToken?: string }[];
}): Promise<ModelResult> {
  if (process.env.MOCK_LLM === "1") return runMock(opts.messages);
  const cfg = PROVIDERS[opts.provider];
  if (!providerConfigured(opts.provider))
    throw new Error(
      `${cfg.label} isn't configured yet. Add ${cfg.keyEnv} in your environment to use it.`,
    );
  const model = opts.model || cfg.defaultModel;
  if (cfg.kind === "anthropic")
    return runAnthropic(model, opts.system, opts.messages, opts.tools, opts.mcpServers);
  return runOpenAICompatible(cfg, model, opts.system, opts.messages, opts.tools);
}
