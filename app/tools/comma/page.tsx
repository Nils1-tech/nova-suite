"use client";

import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";

type SplitBy = "newline" | "comma" | "space" | "custom";

export default function CommaSeparatorPage() {
  const [input, setInput] = useState("");
  const [splitBy, setSplitBy] = useState<SplitBy>("newline");
  const [customSplit, setCustomSplit] = useState(",");
  const [joiner, setJoiner] = useState(", ");
  const [trim, setTrim] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [dedupe, setDedupe] = useState(false);
  const [sort, setSort] = useState(false);
  const [wrap, setWrap] = useState<"" | "'" | '"'>("");
  const [copied, setCopied] = useState(false);

  const { output, count } = useMemo(() => {
    const delim =
      splitBy === "newline"
        ? /\r?\n/
        : splitBy === "comma"
        ? ","
        : splitBy === "space"
        ? /\s+/
        : customSplit || ",";
    let parts = input.split(delim as any);
    if (trim) parts = parts.map((p) => p.trim());
    if (removeEmpty) parts = parts.filter((p) => p.length > 0);
    if (dedupe) parts = Array.from(new Set(parts));
    if (sort) parts = [...parts].sort((a, b) => a.localeCompare(b));
    const wrapped = wrap ? parts.map((p) => `${wrap}${p}${wrap}`) : parts;
    return { output: wrapped.join(joiner), count: parts.length };
  }, [input, splitBy, customSplit, joiner, trim, removeEmpty, dedupe, sort, wrap]);

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const chk =
    "flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none";
  const field =
    "rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <ToolShell
      icon="🔤"
      title="Comma Separator & List Converter"
      description="Turn lists into comma-separated text (or back). Clean, dedupe, sort, and wrap in quotes — all in your browser."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Input
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"one\ntwo\nthree"}
            className="h-64 w-full resize-y rounded-xl border border-slate-200 p-3 font-mono text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
          <div className="mt-4 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-slate-600">Split by</span>
              <select
                value={splitBy}
                onChange={(e) => setSplitBy(e.target.value as SplitBy)}
                className={field}
              >
                <option value="newline">New line</option>
                <option value="comma">Comma</option>
                <option value="space">Space</option>
                <option value="custom">Custom…</option>
              </select>
              {splitBy === "custom" && (
                <input
                  value={customSplit}
                  onChange={(e) => setCustomSplit(e.target.value)}
                  className={`${field} w-20`}
                  placeholder=";"
                />
              )}
              <span className="text-sm font-medium text-slate-600">Join with</span>
              <input
                value={joiner}
                onChange={(e) => setJoiner(e.target.value)}
                className={`${field} w-24`}
              />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <label className={chk}>
                <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim spaces
              </label>
              <label className={chk}>
                <input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} /> Remove empty
              </label>
              <label className={chk}>
                <input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} /> Remove duplicates
              </label>
              <label className={chk}>
                <input type="checkbox" checked={sort} onChange={(e) => setSort(e.target.checked)} /> Sort A→Z
              </label>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-600">Wrap each in</span>
              {([["", "none"], ["'", "' '"], ['"', '" "']] as const).map(([v, label]) => (
                <button
                  key={label}
                  onClick={() => setWrap(v)}
                  className={`rounded-md px-3 py-1 text-sm font-medium ${
                    wrap === v ? "bg-brand-600 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">
              Output <span className="font-normal text-slate-400">· {count} items</span>
            </label>
            <button onClick={copy} className="btn-primary px-4 py-1.5 text-sm">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            className="h-64 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-sm outline-none"
          />
          <p className="mt-3 text-sm text-slate-500">
            Tip: paste a column from a spreadsheet to get a clean comma list for SQL
            <code className="mx-1 rounded bg-slate-100 px-1">IN (…)</code>, CSV, or tags.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
