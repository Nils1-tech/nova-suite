import { runModel, type NormMsg, type ProviderId, type ToolDef } from "./providers";
import { executeTool, type ToolContext } from "./tools";

/* ---------------------------------------------------------------------------
   The agent loop: plan → call tools → observe → repeat → answer.
   Emits a step trace so the UI can show Nova "working".
--------------------------------------------------------------------------- */

export type Step =
  | { type: "text"; text: string }
  | { type: "tool_call"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; id: string; name: string; result: unknown };

const MAX_STEPS = 8;

export async function runAgent(opts: {
  provider: ProviderId;
  model?: string;
  system: string;
  history: NormMsg[]; // prior user/assistant text turns + the new user message
  tools: ToolDef[];
  ctx: ToolContext;
  mcpServers?: { name: string; url: string; authToken?: string }[];
}): Promise<{ final: string; steps: Step[] }> {
  const messages: NormMsg[] = [...opts.history];
  const steps: Step[] = [];

  for (let i = 0; i < MAX_STEPS; i++) {
    const res = await runModel({
      provider: opts.provider,
      model: opts.model,
      system: opts.system,
      messages,
      tools: opts.tools,
      mcpServers: opts.mcpServers,
    });

    messages.push({ role: "assistant", text: res.text, toolCalls: res.toolCalls, raw: res.raw });
    if (res.text) steps.push({ type: "text", text: res.text });

    if (!res.toolCalls.length) {
      return { final: res.text || "(no response)", steps };
    }

    for (const tc of res.toolCalls) {
      steps.push({ type: "tool_call", id: tc.id, name: tc.name, input: tc.input });
      const result = await executeTool(tc.name, tc.input, opts.ctx);
      steps.push({ type: "tool_result", id: tc.id, name: tc.name, result });
      messages.push({
        role: "tool",
        toolCallId: tc.id,
        name: tc.name,
        content: typeof result === "string" ? result : JSON.stringify(result),
      });
    }
  }

  // Ran out of steps — ask for a final summary with tools off.
  const wrap = await runModel({
    provider: opts.provider,
    model: opts.model,
    system: opts.system + "\n\nWrap up now: give the user your best final answer with what you have.",
    messages,
    tools: [],
    mcpServers: opts.mcpServers,
  });
  if (wrap.text) steps.push({ type: "text", text: wrap.text });
  return { final: wrap.text || "(reached step limit)", steps };
}
