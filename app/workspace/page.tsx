"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  Hexagon,
  Send,
  Loader2,
  Plus,
  Bot as BotIcon,
  Trash2,
  Cpu,
  Paperclip,
  X,
  AlertTriangle,
  Menu,
  Sparkles,
} from "lucide-react";

type Dataset = {
  columns: Record<string, (number | string | null)[]>;
  columnNames: string[];
  rowCount: number;
};
type Step =
  | { type: "text"; text: string }
  | { type: "tool_call"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; id: string; name: string; result: unknown };

type ProviderStatus = {
  id: string;
  label: string;
  configured: boolean;
  defaultModel: string;
  models: { id: string; label: string }[];
};
type Status = { providers: ProviderStatus[] };

type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  steps?: Step[];
  images?: string[];
  used?: { label: string; model: string };
  reason?: string;
  error?: string;
};

type Bot = { id: string; name: string; emoji: string; model: string; persona?: string; builtin?: boolean };
type Conversation = { id: string; title: string; model: string; persona?: string; botEmoji: string; messages: ChatMsg[] };

// model string format: "auto" or "<provider>::<modelId>"
const BUILTIN_BOTS: Bot[] = [
  { id: "auto", name: "DeepSense Auto", emoji: "✨", model: "auto", builtin: true },
  { id: "deepseek", name: "DeepSeek", emoji: "🐳", model: "openrouter::deepseek/deepseek-chat", builtin: true },
  { id: "gpt4o", name: "GPT-4o", emoji: "🟢", model: "openrouter::openai/gpt-4o", builtin: true },
  { id: "claude", name: "Claude", emoji: "🟣", model: "openrouter::anthropic/claude-3.5-sonnet", builtin: true },
  { id: "qwen", name: "Qwen", emoji: "🔵", model: "openrouter::qwen/qwen-2.5-72b-instruct", builtin: true },
  { id: "llama", name: "Llama (free)", emoji: "🦙", model: "groq::llama-3.3-70b-versatile", builtin: true },
  {
    id: "analyst",
    name: "Data Analyst",
    emoji: "📊",
    model: "auto",
    persona:
      "You are a meticulous data analyst. When the user attaches a dataset, use the data tools to compute exact statistics, correlations and forecasts; never guess numbers. Explain findings simply and note reliability (R²).",
    builtin: true,
  },
  {
    id: "artist",
    name: "Image Creator",
    emoji: "🎨",
    model: "auto",
    persona: "You are a creative image generator. When asked for any visual, call generate_image with a vivid, detailed prompt.",
    builtin: true,
  },
];

const uid = () => Math.random().toString(36).slice(2, 10);

export default function Workspace() {
  const [status, setStatus] = useState<Status | null>(null);
  const [bots, setBots] = useState<Bot[]>([]);
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [datasetName, setDatasetName] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBotModal, setShowBotModal] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = convs.find((c) => c.id === activeId);

  // ---- load persisted state ----
  useEffect(() => {
    fetch("/api/nova/status").then((r) => r.json()).then(setStatus).catch(() => {});
    try {
      const b = JSON.parse(localStorage.getItem("ds_bots") || "[]");
      setBots(Array.isArray(b) ? b : []);
    } catch {}
    try {
      const c = JSON.parse(localStorage.getItem("ds_convs") || "[]");
      if (Array.isArray(c) && c.length) {
        setConvs(c);
        setActiveId(c[0].id);
      }
    } catch {}
  }, []);

  const persistConvs = useCallback((next: Conversation[]) => {
    setConvs(next);
    try {
      localStorage.setItem("ds_convs", JSON.stringify(next.slice(0, 50)));
    } catch {}
  }, []);
  const persistBots = useCallback((next: Bot[]) => {
    setBots(next);
    try {
      localStorage.setItem("ds_bots", JSON.stringify(next));
    } catch {}
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages, loading]);

  const allBots = [...BUILTIN_BOTS, ...bots];

  function newChat(bot: Bot) {
    const conv: Conversation = {
      id: uid(),
      title: "New chat",
      model: bot.model,
      persona: bot.persona,
      botEmoji: bot.emoji,
      messages: [],
    };
    persistConvs([conv, ...convs]);
    setActiveId(conv.id);
    setSidebarOpen(false);
  }

  function deleteConv(id: string) {
    const next = convs.filter((c) => c.id !== id);
    persistConvs(next);
    if (activeId === id) setActiveId(next[0]?.id || "");
  }

  function modelLabel(model: string): string {
    if (model === "auto") return "✨ Auto";
    const [, id] = model.split("::");
    for (const p of status?.providers || [])
      for (const m of p.models) if (p.id + "::" + m.id === model || m.id === id) return m.label;
    return id || model;
  }

  function setActiveModel(model: string) {
    if (!active) return;
    persistConvs(convs.map((c) => (c.id === active.id ? { ...c, model } : c)));
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], { defval: null });
      if (!rows.length) throw new Error("empty");
      const columnNames = Object.keys(rows[0]);
      const columns: Record<string, (number | string | null)[]> = {};
      for (const c of columnNames) columns[c] = rows.map((r) => r[c] as number | string | null);
      setDataset({ columns, columnNames, rowCount: rows.length });
      setDatasetName(file.name);
    } catch {
      alert("Couldn't read that file. Use a CSV or XLSX with a header row.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    // ensure there is a conversation
    let conv = active;
    if (!conv) {
      conv = { id: uid(), title: "New chat", model: "auto", botEmoji: "✨", messages: [] };
      persistConvs([conv, ...convs]);
      setActiveId(conv.id);
    }
    setInput("");
    const userMsg: ChatMsg = { role: "user", content: text };
    const history = [...conv.messages, userMsg];
    const title = conv.messages.length === 0 ? text.slice(0, 40) : conv.title;
    let working = convs.map((c) => (c.id === conv!.id ? { ...c, title, messages: history } : c));
    if (!convs.find((c) => c.id === conv!.id)) working = [{ ...conv, title, messages: history }, ...convs];
    persistConvs(working);
    setLoading(true);

    const provider = conv.model === "auto" ? "auto" : conv.model.split("::")[0];
    const model = conv.model === "auto" ? undefined : conv.model.split("::")[1];

    try {
      const r = await fetch("/api/nova/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model,
          persona: conv.persona,
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          skills: ["data", "images"],
          dataset: dataset || undefined,
        }),
      });
      const data = await r.json();
      let botMsg: ChatMsg;
      if (data.error) botMsg = { role: "assistant", content: "", error: data.error };
      else {
        const images: string[] = [];
        for (const s of data.steps || [])
          if (s.type === "tool_result" && s.name === "generate_image") {
            const res = s.result as { image_url?: string };
            if (res?.image_url) images.push(res.image_url);
          }
        botMsg = { role: "assistant", content: data.final || "", steps: data.steps, images, used: data.used, reason: data.reason };
      }
      setConvs((prev) => {
        const next = prev.map((c) => (c.id === conv!.id ? { ...c, messages: [...c.messages, botMsg] } : c));
        try { localStorage.setItem("ds_convs", JSON.stringify(next.slice(0, 50))); } catch {}
        return next;
      });
    } catch {
      setConvs((prev) =>
        prev.map((c) => (c.id === conv!.id ? { ...c, messages: [...c.messages, { role: "assistant", content: "", error: "Network error. Please try again." }] } : c)),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* ---------------- Sidebar ---------------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 border-r border-white/10 bg-slate-950/95 backdrop-blur-xl transition-transform lg:static lg:translate-x-0 lg:bg-slate-950/40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-3">
          <button
            onClick={() => newChat(BUILTIN_BOTS[0])}
            className="btn-primary mb-4 w-full justify-start"
          >
            <Plus className="h-4 w-4" /> New chat
          </button>

          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bots</span>
            <button onClick={() => setShowBotModal(true)} className="text-slate-400 hover:text-white" title="Create a bot">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="mb-4 space-y-0.5">
            {allBots.map((b) => (
              <button
                key={b.id}
                onClick={() => newChat(b)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-slate-300 transition-colors hover:bg-white/5"
              >
                <span className="text-base">{b.emoji}</span>
                <span className="flex-1 truncate">{b.name}</span>
                {!b.builtin && (
                  <Trash2
                    className="h-3.5 w-3.5 shrink-0 text-slate-600 hover:text-rose-300"
                    onClick={(e) => {
                      e.stopPropagation();
                      persistBots(bots.filter((x) => x.id !== b.id));
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Chats</div>
          <div className="flex-1 space-y-0.5 overflow-y-auto">
            {convs.length === 0 && <p className="px-2.5 text-xs text-slate-600">No conversations yet.</p>}
            {convs.map((c) => (
              <div
                key={c.id}
                onClick={() => { setActiveId(c.id); setSidebarOpen(false); }}
                className={`group flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  c.id === activeId ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5"
                }`}
              >
                <span className="text-sm">{c.botEmoji || "💬"}</span>
                <span className="flex-1 truncate">{c.title}</span>
                <Trash2
                  className="h-3.5 w-3.5 shrink-0 text-slate-600 opacity-0 group-hover:opacity-100 hover:text-rose-300"
                  onClick={(e) => { e.stopPropagation(); deleteConv(c.id); }}
                />
              </div>
            ))}
          </div>

          <Link href="/" className="mt-3 flex items-center gap-2 px-2.5 text-xs text-slate-500 hover:text-slate-300">
            <Hexagon className="h-3.5 w-3.5" /> DeepSense — home
          </Link>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* ---------------- Chat ---------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
          <button className="lg:hidden text-slate-300" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-slate-500" />
            <select
              value={active?.model || "auto"}
              onChange={(e) => setActiveModel(e.target.value)}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm text-slate-100 outline-none focus:border-brand-400"
            >
              <option value="auto" className="bg-slate-900">✨ Auto — best per task</option>
              {status?.providers.map((p) => (
                <optgroup key={p.id} label={p.label + (p.configured ? "" : " — needs key")}>
                  {p.models.map((m) => (
                    <option key={m.id} value={p.id + "::" + m.id} className="bg-slate-900">{m.label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <span className="ml-auto text-xs text-slate-600">{active?.persona ? "custom bot" : ""}</span>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6">
            {(!active || active.messages.length === 0) && (
              <div className="mt-[12vh] text-center">
                <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-400 text-2xl font-extrabold text-white">D</span>
                <h2 className="mt-4 text-2xl font-bold text-white">How can I help?</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Chatting with <b className="text-slate-200">{active ? modelLabel(active.model) : "✨ Auto"}</b>. Pick a model above, or a bot on the left.
                </p>
                <div className="mx-auto mt-6 grid max-w-xl gap-2 text-left">
                  {["Explain quantum computing like I'm 10.", "Write a product launch email.", "Upload a CSV, then forecast next quarter."].map((s) => (
                    <button key={s} onClick={() => setInput(s)} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-sm text-slate-300 hover:border-white/20 hover:bg-white/[0.05]">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {active?.messages.map((m, i) => <Bubble key={i} m={m} />)}

            {loading && (
              <div className="flex items-center gap-2 py-3 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-cyan-300" /> Thinking…
              </div>
            )}
          </div>
        </div>

        {/* composer */}
        <div className="border-t border-white/10 bg-slate-950/40 p-3">
          <div className="mx-auto max-w-3xl">
            {dataset && (
              <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                📊 {datasetName} · {dataset.rowCount} rows
                <button onClick={() => { setDataset(null); setDatasetName(""); }} className="text-slate-500 hover:text-rose-300"><X className="h-3.5 w-3.5" /></button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <button onClick={() => fileRef.current?.click()} title="Attach data (CSV/XLSX)" className="btn-ghost h-[46px] px-3">
                <Paperclip className="h-4 w-4" />
              </button>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={onFile} className="hidden" />
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                rows={1}
                placeholder="Message DeepSense…  (Enter to send)"
                className="field max-h-40 min-h-[46px] flex-1 resize-none"
              />
              <button onClick={send} disabled={loading || !input.trim()} className="btn-primary h-[46px] px-4 disabled:opacity-40">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-slate-600">DeepSense can use multiple models. Responses may vary by model.</p>
          </div>
        </div>
      </div>

      {showBotModal && <BotModal status={status} onClose={() => setShowBotModal(false)} onCreate={(b) => { persistBots([...bots, b]); setShowBotModal(false); newChat(b); }} />}
    </div>
  );
}

/* ----------------------------- components ----------------------------- */

function Bubble({ m }: { m: ChatMsg }) {
  if (m.role === "user")
    return (
      <div className="flex justify-end py-2">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-500/20 px-4 py-2.5 text-sm text-slate-100 ring-1 ring-brand-400/30">{m.content}</div>
      </div>
    );
  return (
    <div className="flex gap-3 py-2">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 text-xs font-bold text-white">D</span>
      <div className="min-w-0 flex-1 space-y-2">
        {m.steps && m.steps.some((s) => s.type !== "text") && (
          <div className="space-y-1 rounded-xl border border-white/10 bg-white/[0.02] p-2.5 text-xs">
            {m.steps.map((s, i) => {
              if (s.type === "tool_call")
                return <div key={i} className="font-mono text-cyan-300/90">⚙ {s.name}({Object.entries(s.input).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")})</div>;
              if (s.type === "tool_result") {
                const r = s.result as { error?: string };
                return <div key={i} className="truncate pl-4 font-mono text-slate-500">{r?.error ? "⚠ " + r.error : summarize(s.result)}</div>;
              }
              return null;
            })}
          </div>
        )}
        {m.images && m.images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {m.images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="Generated" className="max-h-80 rounded-xl border border-white/10" />
            ))}
          </div>
        )}
        {m.error && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {m.error}
          </div>
        )}
        {m.content && <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-slate-200">{m.content}</div>}
        {m.used && (
          <p className="flex items-center gap-1.5 pl-1 text-[11px] text-slate-500">
            <Cpu className="h-3 w-3" /> {m.reason ? "Auto · " + m.reason + " · " : ""}{m.used.model}
          </p>
        )}
      </div>
    </div>
  );
}

function BotModal({ status, onClose, onCreate }: { status: Status | null; onClose: () => void; onCreate: (b: Bot) => void }) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🤖");
  const [model, setModel] = useState("auto");
  const [persona, setPersona] = useState("");
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div className="glass w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="flex items-center gap-2 text-lg font-bold text-white"><BotIcon className="h-5 w-5 text-cyan-300" /> Create a bot</h3>
        <p className="mt-1 text-xs text-slate-500">Give it a name, pick a base model, and describe how it should behave.</p>
        <div className="mt-4 flex gap-2">
          <input value={emoji} onChange={(e) => setEmoji(e.target.value.slice(0, 2))} className="field w-14 text-center" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Bot name" className="field flex-1" />
        </div>
        <select value={model} onChange={(e) => setModel(e.target.value)} className="field mt-3">
          <option value="auto" className="bg-slate-900">✨ Auto</option>
          {status?.providers.map((p) => (
            <optgroup key={p.id} label={p.label}>
              {p.models.map((m) => <option key={m.id} value={p.id + "::" + m.id} className="bg-slate-900">{m.label}</option>)}
            </optgroup>
          ))}
        </select>
        <textarea value={persona} onChange={(e) => setPersona(e.target.value)} rows={4} placeholder="Personality & instructions (e.g. 'You are a witty copywriter who writes punchy marketing copy.')" className="field mt-3 resize-none" />
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button
            onClick={() => name.trim() && onCreate({ id: uid(), name: name.trim(), emoji: emoji || "🤖", model, persona: persona.trim() || undefined })}
            className="btn-primary disabled:opacity-40"
            disabled={!name.trim()}
          >
            <Sparkles className="h-4 w-4" /> Create
          </button>
        </div>
      </div>
    </div>
  );
}

function summarize(result: unknown): string {
  if (result == null) return "done";
  if (typeof result === "string") return result.slice(0, 120);
  try {
    const s = JSON.stringify(result);
    return s.length > 120 ? s.slice(0, 117) + "…" : s;
  } catch {
    return "done";
  }
}
