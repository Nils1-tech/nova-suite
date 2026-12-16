"use client";

import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";

const TYPES = ["Email", "Blog post", "Social post", "Product description", "Summary", "Ad copy", "Cover letter"];
const TONES = ["Professional", "Friendly", "Persuasive", "Casual", "Formal", "Enthusiastic", "Empathetic"];
const LENGTHS = ["Short", "Medium", "Long"];

export default function WriterPage() {
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("Email");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Medium");
  const [language, setLanguage] = useState("English");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    setOutput("");
    try {
      const res = await fetch("/api/writer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          type: type.toLowerCase(),
          tone: tone.toLowerCase(),
          length: length.toLowerCase(),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setOutput(data.text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const field =
    "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <ToolShell
      icon="✍️"
      title="AI Writer"
      description="Draft emails, posts, descriptions and more. Pick a type and tone, describe the topic, and get ready-to-use copy."
    >
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Controls */}
        <div className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">What should I write about?</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. A follow-up email to a client who hasn't replied in a week about the project proposal"
              className="h-28 w-full resize-y rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className={field}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Tone</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)} className={field}>
                {TONES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Length</label>
              <select value={length} onChange={(e) => setLength(e.target.value)} className={field}>
                {LENGTHS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Language</label>
              <input value={language} onChange={(e) => setLanguage(e.target.value)} className={field} />
            </div>
          </div>
          <button onClick={generate} disabled={loading || !topic.trim()} className="btn-primary w-full py-3 text-base disabled:opacity-50">
            {loading ? "Writing…" : "✨ Generate"}
          </button>
        </div>

        {/* Output */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Result</span>
            {output && (
              <button onClick={copy} className="btn-ghost px-4 py-1.5 text-sm">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>
          )}

          {loading && (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${90 - i * 8}%` }} />
              ))}
            </div>
          )}

          {!loading && !error && !output && (
            <div className="flex flex-1 items-center justify-center py-16 text-center text-slate-400">
              <p>Describe your topic and hit Generate.<br />Your draft appears here.</p>
            </div>
          )}

          {output && (
            <textarea
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              className="min-h-[340px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          )}
          {output && <p className="mt-2 text-xs text-slate-400">Editable — tweak it before you copy.</p>}
        </div>
      </div>
    </ToolShell>
  );
}
