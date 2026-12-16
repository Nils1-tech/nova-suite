"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { ToolShell } from "@/components/ToolShell";

type Row = Record<string, unknown>;

const SERIES = "#598cff"; // validated categorical slot 1 (dark surface)
const GRID = "rgba(148,163,184,0.15)"; // recessive gridlines on dark
const TEXT2 = "#94a3b8"; // slate-400 axis labels

function isNum(v: unknown): v is number {
  return typeof v === "number" && !isNaN(v);
}
function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/** Clean, accessible SVG bar chart (sum of a numeric column by category). */
function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720, H = 360, padL = 56, padR = 16, padT = 16, padB = 70;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.value));
  const n = data.length || 1;
  const band = plotW / n;
  const barW = Math.min(46, band * 0.62);
  const ticks = 4;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Bar chart">
        {/* gridlines + y labels */}
        {Array.from({ length: ticks + 1 }).map((_, i) => {
          const val = (max / ticks) * i;
          const y = padT + plotH - (plotH * i) / ticks;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke={GRID} strokeWidth={1} />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill={TEXT2}>{fmt(val)}</text>
            </g>
          );
        })}
        {/* bars */}
        {data.map((d, i) => {
          const h = (d.value / max) * plotH;
          const x = padL + band * i + (band - barW) / 2;
          const y = padT + plotH - h;
          const on = hover === i;
          const short = d.label.length > 12 ? d.label.slice(0, 11) + "…" : d.label;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={padL + band * i} y={padT} width={band} height={plotH} fill="transparent" />
              <rect x={x} y={y} width={barW} height={Math.max(0, h)} rx={4} fill={SERIES} opacity={on ? 1 : 0.9} />
              <text x={x + barW / 2} y={H - padB + 16} textAnchor="middle" fontSize="11" fill={TEXT2} transform={n > 8 ? `rotate(35 ${x + barW / 2} ${H - padB + 16})` : undefined}>{short}</text>
            </g>
          );
        })}
        {/* baseline */}
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
      </svg>
      {hover != null && data[hover] && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs text-white shadow">
          <span className="font-semibold">{data[hover].label}</span> · {fmt(data[hover].value)}
        </div>
      )}
    </div>
  );
}

export default function ExcelDashboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [cols, setCols] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [catCol, setCatCol] = useState("");
  const [numCol, setNumCol] = useState("");

  const numericCols = useMemo(
    () => cols.filter((c) => rows.some((r) => isNum(r[c]))),
    [cols, rows]
  );
  const categoryCols = useMemo(
    () => cols.filter((c) => !numericCols.includes(c)),
    [cols, numericCols]
  );

  async function load(file: File) {
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Row>(ws, { defval: null });
      if (!json.length) throw new Error("No rows found in the first sheet.");
      const keys = Object.keys(json[0]);
      setRows(json);
      setCols(keys);
      setFileName(file.name);
      const nums = keys.filter((c) => json.some((r) => isNum(r[c])));
      const cats = keys.filter((c) => !nums.includes(c));
      setCatCol(cats[0] || keys[0] || "");
      setNumCol(nums[0] || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    }
  }

  const chartData = useMemo(() => {
    if (!catCol || !numCol) return [];
    const map = new Map<string, number>();
    for (const r of rows) {
      const k = String(r[catCol] ?? "—");
      const v = r[numCol];
      if (isNum(v)) map.set(k, (map.get(k) || 0) + v);
    }
    return Array.from(map, ([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 15);
  }, [rows, catCol, numCol]);

  const stats = useMemo(() => {
    if (!numCol) return null;
    const vals = rows.map((r) => r[numCol]).filter(isNum) as number[];
    if (!vals.length) return null;
    const sum = vals.reduce((a, b) => a + b, 0);
    return { sum, avg: sum / vals.length, min: Math.min(...vals), max: Math.max(...vals), count: vals.length };
  }, [rows, numCol]);

  const field = "rounded-lg border border-white/10 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <ToolShell
      icon="📊"
      title="Excel Dashboard"
      description="Upload a CSV or Excel file and instantly get KPIs, a chart and a clean table — all in your browser."
    >
      {rows.length === 0 ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) load(f); }}
          className={`flex h-60 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors ${
            dragging ? "border-brand-500 bg-brand-500/15" : "border-white/15 bg-white/5"
          }`}
        >
          <span className="text-4xl">📊</span>
          <p className="mt-3 font-semibold text-slate-200">Drop a CSV or Excel file, or click</p>
          <p className="mt-1 text-sm text-slate-400">.csv, .xlsx, .xls · parsed in your browser</p>
          <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f); }} />
        </label>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-400">
              <span className="font-medium text-slate-200">{fileName}</span> · {rows.length} rows · {cols.length} columns
            </p>
            <button onClick={() => { setRows([]); setCols([]); setFileName(""); }} className="btn-ghost px-4 py-1.5 text-sm">New file</button>
          </div>

          {/* KPIs */}
          {stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: `Total ${numCol}`, value: fmt(stats.sum) },
                { label: "Average", value: fmt(stats.avg) },
                { label: "Max", value: fmt(stats.max) },
                { label: "Min", value: fmt(stats.min) },
              ].map((k) => (
                <div key={k.label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-400">{k.label}</p>
                  <p className="mt-1 text-2xl font-bold text-white">{k.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Chart */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-200">Chart</span>
              <span className="text-sm text-slate-400">Sum of</span>
              <select value={numCol} onChange={(e) => setNumCol(e.target.value)} className={field}>
                {numericCols.map((c) => <option key={c}>{c}</option>)}
              </select>
              <span className="text-sm text-slate-400">by</span>
              <select value={catCol} onChange={(e) => setCatCol(e.target.value)} className={field}>
                {categoryCols.concat(numericCols).map((c) => <option key={c}>{c}</option>)}
              </select>
              <span className="text-xs text-slate-500">top 15</span>
            </div>
            {chartData.length ? <BarChart data={chartData} /> : <p className="py-10 text-center text-slate-500">Pick a numeric column to chart.</p>}
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-white/10 bg-white/5">
            <div className="border-b border-white/10 px-5 py-3 text-sm font-semibold text-slate-200">Data preview (first 50 rows)</div>
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white/5">
                  <tr>{cols.map((c) => <th key={c} className="whitespace-nowrap px-4 py-2 text-left font-semibold text-slate-300">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.slice(0, 50).map((r, i) => (
                    <tr key={i} className="border-t border-white/10">
                      {cols.map((c) => <td key={c} className="whitespace-nowrap px-4 py-2 text-slate-200">{isNum(r[c]) ? fmt(r[c] as number) : String(r[c] ?? "")}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </ToolShell>
  );
}
