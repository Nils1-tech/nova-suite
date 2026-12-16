"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  Hexagon,
  Send,
  Loader2,
  Database,
  Image as ImageIcon,
  Mail,
  Plug,
  Upload,
  X,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Trash2,
  Sparkles,
} from "lucide-react";

type ToolGroup = "data" | "images" | "email";
type Dataset = {
  columns: Record<string, (number | string | null)[]>;
  columnNames: string[];
  rowCount: number;
};
type Step =
  | { type: "text"; text: string }
  | { type: "tool_call"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; id: string; name: string; result: unknown };

type ProviderId = "anthropic" | "groq" | "openai" | "openrouter";
type ProviderStatus = {
  id: ProviderId;
  label: string;
  configured: boolean;
  defaultModel: string;
  models: { id: string; label: string }[];
};
type Status = {
  providers: ProviderStatus[];
  imageConfigured: boolean;
  googleConfigured: boolean;
  gmailConnected: boolean;
};

type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  steps?: Step[];
  images?: string[];
  error?: string;
  used?: { provider: string; model: string; label: string };
  autoReason?: string;
};

const KEY_ENV: Record<ProviderId, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  groq: "GROQ_API_KEY",
  openai: "OPENAI_API_KEY",
  openrouter: "OPENROUTER_API_KEY",
};

const SKILL_META: { key: ToolGroup | "mcp"; label: string; icon: typeof Database; hint: string }[] = [
  { key: "data", label: "Data analysis", icon: Database, hint: "Upload a spreadsheet to analyze & forecast" },
  { key: "images", label: "Image generation", icon: ImageIcon, hint: "Needs an image API key" },
  { key: "email", label: "Email assistant", icon: Mail, hint: "Connect Gmail to read & draft" },
  { key: "mcp", label: "MCP tools", icon: Plug, hint: "Claude only" },
];

export default function WorkspacePage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [provider, setProvider] = useState<ProviderId | "auto">("auto");
  const [model, setModel] = useState<string>("");
  const [customModel, setCustomModel] = useState<string>("");
  const [skills, setSkills] = useState<Record<string, boolean>>({
    data: true,
    images: false,
    email: false,
    mcp: false,
  });
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [datasetName, setDatasetName] = useState("");
  const [mcpServers, setMcpServers] = useState<{ name: string; url: string }[]>([]);
  const [mcpName, setMcpName] = useState("");
  const [mcpUrl, setMcpUrl] = useState("");

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load provider/skill status
  async function loadStatus() {
    try {
      const r = await fetch("/api/nova/status");
      const s: Status = await r.json();
      setStatus(s);
      // Keep "auto" if selected; otherwise keep a valid provider.
      setProvider((prev) =>
        prev === "auto" || s.providers.some((p) => p.id === prev) ? prev : "auto",
      );
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    loadStatus();
    // email connect/disconnect feedback from OAuth redirect
    const q = new URLSearchParams(window.location.search);
    if (q.get("email_connected")) {
      setToast({ kind: "ok", text: "Gmail connected. Nova can now read your inbox and draft replies." });
      setSkills((s) => ({ ...s, email: true }));
      window.history.replaceState({}, "", "/workspace");
    } else if (q.get("email_error")) {
      setToast({
        kind: "err",
        text:
          q.get("email_error") === "not_configured"
            ? "Google isn't set up on the server yet (GOOGLE_CLIENT_ID/SECRET)."
            : "Couldn't connect Gmail. Please try again.",
      });
      window.history.replaceState({}, "", "/workspace");
    }
  }, []);

  // Keep model in sync with provider
  useEffect(() => {
    if (provider === "auto") {
      setModel("");
      return;
    }
    const p = status?.providers.find((x) => x.id === provider);
    if (p) setModel(p.defaultModel);
    setCustomModel("");
  }, [provider, status]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const providerStatus =
    provider === "auto" ? undefined : status?.providers.find((p) => p.id === provider);

  function toggleSkill(key: string) {
    setSkills((s) => ({ ...s, [key]: !s[key] }));
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });
      if (!rows.length) throw new Error("empty");
      const columnNames = Object.keys(rows[0]);
      const columns: Record<string, (number | string | null)[]> = {};
      for (const c of columnNames) columns[c] = rows.map((r) => r[c] as number | string | null);
      setDataset({ columns, columnNames, rowCount: rows.length });
      setDatasetName(file.name);
      setSkills((s) => ({ ...s, data: true }));
      setToast({ kind: "ok", text: `Loaded ${rows.length} rows · ${columnNames.length} columns.` });
    } catch {
      setToast({ kind: "err", text: "Couldn't read that file. Use a CSV or XLSX with a header row." });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function activeSkillGroups(): ToolGroup[] {
    return (["data", "images", "email"] as ToolGroup[]).filter((k) => skills[k]);
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const history = [...messages, { role: "user" as const, content: text }];
    setMessages(history);
    setLoading(true);
    try {
      const r = await fetch("/api/nova/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model: provider === "auto" ? undefined : (customModel.trim() || model),
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          skills: activeSkillGroups(),
          dataset: skills.data ? dataset : undefined,
          mcpServers: provider === "anthropic" && skills.mcp ? mcpServers : undefined,
        }),
      });
      const data = await r.json();
      if (data.error) {
        setMessages((m) => [...m, { role: "assistant", content: "", error: data.error }]);
      } else {
        const steps: Step[] = data.steps || [];
        const images: string[] = [];
        for (const s of steps) {
          if (s.type === "tool_result" && s.name === "generate_image") {
            const res = s.result as { image_url?: string };
            if (res?.image_url) images.push(res.image_url);
          }
        }
        setMessages((m) => [
          ...m,
          { role: "assistant", content: data.final || "", steps, images, used: data.used, autoReason: data.autoReason },
        ]);
      }
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "", error: "Network error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  function addMcp() {
    if (!mcpName.trim() || !mcpUrl.trim()) return;
    setMcpServers((s) => [...s, { name: mcpName.trim(), url: mcpUrl.trim() }]);
    setMcpName("");
    setMcpUrl("");
  }

  async function disconnectGmail() {
    await fetch("/api/nova/google/disconnect", { method: "POST" });
    setToast({ kind: "ok", text: "Gmail disconnected." });
    loadStatus();
  }

  return (
    <div className="container-page grid gap-6 py-8 lg:grid-cols-[320px_1fr]">
      {/* ---------------- Sidebar ---------------- */}
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="glass p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 text-white">
              <Hexagon className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Nova workspace</p>
              <p className="text-xs text-slate-500">Pick a brain, turn on skills</p>
            </div>
          </div>

          {/* Model picker */}
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Cpu className="mr-1 inline h-3.5 w-3.5" /> Model
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as ProviderId | "auto")}
            className="field mb-2"
          >
            <option value="auto" className="bg-slate-900">✨ Auto — Nova picks</option>
            {status?.providers.map((p) => (
              <option key={p.id} value={p.id} className="bg-slate-900">
                {p.label} {p.configured ? "" : "— needs key"}
              </option>
            ))}
          </select>

          {provider === "auto" ? (
            <p className="flex items-start gap-1.5 rounded-lg bg-brand-500/10 px-3 py-2 text-xs text-slate-300">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
              Nova routes each task to the best available model — a strong one for
              analysis &amp; tools, a fast one for quick questions.
            </p>
          ) : (
            <>
              <select value={model} onChange={(e) => setModel(e.target.value)} className="field">
                {providerStatus?.models.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.label}
                  </option>
                ))}
              </select>
              {provider === "openrouter" && (
                <input
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="or paste any model id (e.g. x-ai/grok-2)"
                  className="fieldI mt-2 w-full text-xs"
                />
              )}
              {providerStatus && !providerStatus.configured && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-300/90">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Add <code className="font-mono">{KEY_ENV[providerStatus.id]}</code> in your deployment to use {providerStatus.label}.
                </p>
              )}
            </>
          )}
        </div>

        {/* Skills */}
        <div className="glass p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</p>
          <div className="space-y-2">
            {SKILL_META.map((s) => {
              const on = skills[s.key];
              const disabled = s.key === "mcp" && provider !== "anthropic";
              return (
                <button
                  key={s.key}
                  onClick={() => !disabled && toggleSkill(s.key)}
                  disabled={disabled}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    on && !disabled
                      ? "border-brand-400/50 bg-brand-500/10"
                      : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                  } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  <s.icon className={`h-4 w-4 shrink-0 ${on && !disabled ? "text-cyan-300" : "text-slate-400"}`} />
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-slate-200">{s.label}</span>
                    <span className="block text-[11px] text-slate-500">{s.hint}</span>
                  </span>
                  <span
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                      on && !disabled ? "bg-brand-500" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                        on && !disabled ? "left-4" : "left-0.5"
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Data upload */}
          {skills.data && (
            <div className="mt-3 border-t border-white/10 pt-3">
              {dataset ? (
                <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs">
                  <span className="truncate text-slate-300">
                    <Database className="mr-1 inline h-3.5 w-3.5 text-cyan-300" />
                    {datasetName} · {dataset.rowCount} rows
                  </span>
                  <button onClick={() => { setDataset(null); setDatasetName(""); }} className="text-slate-500 hover:text-rose-300">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button onClick={() => fileRef.current?.click()} className="btn-ghost w-full text-xs">
                  <Upload className="h-3.5 w-3.5" /> Upload CSV / XLSX
                </button>
              )}
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={onFile} className="hidden" />
            </div>
          )}

          {/* Email connect */}
          {skills.email && (
            <div className="mt-3 border-t border-white/10 pt-3 text-xs">
              {status?.gmailConnected ? (
                <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-2">
                  <span className="text-emerald-300"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" /> Gmail connected</span>
                  <button onClick={disconnectGmail} className="text-slate-400 hover:text-rose-300">Disconnect</button>
                </div>
              ) : (
                <a href="/api/nova/google" className="btn-ghost w-full text-xs">
                  <Mail className="h-3.5 w-3.5" /> Connect Gmail
                </a>
              )}
              {status && !status.googleConfigured && (
                <p className="mt-1.5 text-[11px] text-slate-500">Server needs GOOGLE_CLIENT_ID / SECRET.</p>
              )}
            </div>
          )}

          {/* MCP servers */}
          {skills.mcp && provider === "anthropic" && (
            <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
              {mcpServers.map((m, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5 text-xs">
                  <span className="truncate text-slate-300">{m.name}</span>
                  <button onClick={() => setMcpServers((s) => s.filter((_, j) => j !== i))} className="text-slate-500 hover:text-rose-300">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <input value={mcpName} onChange={(e) => setMcpName(e.target.value)} placeholder="Server name" className="fieldI w-full text-xs" />
              <input value={mcpUrl} onChange={(e) => setMcpUrl(e.target.value)} placeholder="https://mcp.example.com/sse" className="fieldI w-full text-xs" />
              <button onClick={addMcp} className="btn-ghost w-full text-xs">Add MCP server</button>
            </div>
          )}
        </div>
      </aside>

      {/* ---------------- Chat ---------------- */}
      <div className="flex h-[calc(100vh-8rem)] flex-col glass overflow-hidden">
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 && (
            <div className="mx-auto mt-10 max-w-lg text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-400 text-white">
                <Sparkles className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-white">Assign Nova a task</h2>
              <p className="mt-2 text-sm text-slate-400">
                It plans, uses its tools, and shows the outcome. Try one:
              </p>
              <div className="mt-5 grid gap-2 text-left">
                {[
                  "Upload a sheet, then: forecast the next 3 months of revenue and tell me the trend.",
                  "Draft a friendly reply to my latest unread email.",
                  "Create an image of a minimalist logo for a coffee brand called Orbit.",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <MessageBubble key={i} msg={m} />
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
              Nova is working…
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-white/10 bg-slate-950/40 p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Assign a task…  (Enter to send, Shift+Enter for a new line)"
              className="field max-h-40 min-h-[44px] flex-1 resize-none"
            />
            <button onClick={send} disabled={loading || !input.trim()} className="btn-primary h-[44px] px-4 disabled:opacity-40">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm shadow-xl backdrop-blur ${
              toast.kind === "ok"
                ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                : "border-amber-400/30 bg-amber-500/15 text-amber-200"
            }`}
          >
            {toast.kind === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            {toast.text}
            <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Footer note */}
      <p className="lg:col-span-2 text-center text-xs text-slate-600">
        Nova never sends email on its own — it only drafts for your review.{" "}
        <Link href="/" className="underline hover:text-slate-400">Back to home</Link>
      </p>
    </div>
  );
}

/* --------------------------- message rendering --------------------------- */

function MessageBubble({ msg }: { msg: ChatMsg }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-500/20 px-4 py-2.5 text-sm text-slate-100 ring-1 ring-brand-400/30">
          {msg.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 text-white">
        <Hexagon className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        {/* step trace */}
        {msg.steps && msg.steps.filter((s) => s.type !== "text").length > 0 && (
          <div className="space-y-1 rounded-xl border border-white/10 bg-white/[0.02] p-3">
            {msg.steps.map((s, i) => {
              if (s.type === "tool_call")
                return (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 font-mono font-semibold text-cyan-300">fn</span>
                    <span className="font-mono text-slate-400">
                      {s.name}({Object.entries(s.input).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")})
                    </span>
                  </div>
                );
              if (s.type === "tool_result") {
                const res = s.result as { error?: string };
                const ok = !res?.error;
                return (
                  <div key={i} className="flex items-start gap-2 pl-7 text-xs">
                    {ok ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    )}
                    <span className="truncate font-mono text-slate-500">
                      {ok
                        ? summarize(s.result)
                        : res.error}
                    </span>
                  </div>
                );
              }
              return null;
            })}
          </div>
        )}

        {/* generated images */}
        {msg.images && msg.images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {msg.images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="Generated" className="max-h-80 rounded-xl border border-white/10" />
            ))}
          </div>
        )}

        {/* error */}
        {msg.error && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {msg.error}
          </div>
        )}

        {/* final text */}
        {msg.content && (
          <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-slate-200">
            {msg.content}
          </div>
        )}

        {/* which model answered */}
        {msg.used && (
          <p className="flex items-center gap-1.5 pl-1 text-[11px] text-slate-500">
            <Cpu className="h-3 w-3" />
            {msg.autoReason ? `Auto · ${msg.autoReason}` : msg.used.label}
            <span className="font-mono text-slate-600">· {msg.used.model}</span>
          </p>
        )}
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
