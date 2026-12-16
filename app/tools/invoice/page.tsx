"use client";

import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";

type Line = { id: string; desc: string; qty: number; rate: number };

const CURRENCIES = [
  { label: "USD $", symbol: "$" },
  { label: "EUR €", symbol: "€" },
  { label: "GBP £", symbol: "£" },
  { label: "INR ₹", symbol: "₹" },
  { label: "AUD $", symbol: "A$" },
];

export default function InvoiceMakerPage() {
  const [fromName, setFromName] = useState("Your Business");
  const [fromDetails, setFromDetails] = useState("hello@yourbusiness.com\n123 Street, City");
  const [toName, setToName] = useState("Client Name");
  const [toDetails, setToDetails] = useState("client@email.com\nClient address");
  const [number, setNumber] = useState("INV-001");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState("");
  const [symbol, setSymbol] = useState("$");
  const [taxPct, setTaxPct] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business!");
  const [accent, setAccent] = useState("#2442f5");
  const [lines, setLines] = useState<Line[]>([
    { id: crypto.randomUUID(), desc: "Design work", qty: 1, rate: 500 },
  ]);

  const { subtotal, tax, total } = useMemo(() => {
    const sub = lines.reduce((s, l) => s + (l.qty || 0) * (l.rate || 0), 0);
    const t = (sub * (taxPct || 0)) / 100;
    return { subtotal: sub, tax: t, total: sub + t };
  }, [lines, taxPct]);

  const fmt = (n: number) =>
    `${symbol}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  function setLine(id: string, patch: Partial<Line>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }
  function addLine() {
    setLines((prev) => [...prev, { id: crypto.randomUUID(), desc: "", qty: 1, rate: 0 }]);
  }
  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  const field =
    "w-full rounded-lg border border-white/10 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";
  // inline variant (no w-full) for flex rows
  const fieldI =
    "rounded-lg border border-white/10 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <ToolShell
      icon="🧾"
      title="Invoice Maker"
      description="Fill in the details, watch the invoice build live, then download it as a PDF. Nothing leaves your browser."
    >
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* FORM */}
        <div className="h-fit space-y-5 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Invoice #</label>
              <input value={number} onChange={(e) => setNumber(e.target.value)} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Currency</label>
              <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className={field}>
                {CURRENCIES.map((c) => <option key={c.label} value={c.symbol}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Issue date</label>
              <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Due date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={field} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">From</label>
              <input value={fromName} onChange={(e) => setFromName(e.target.value)} className={`${field} mb-2`} />
              <textarea value={fromDetails} onChange={(e) => setFromDetails(e.target.value)} className={`${field} h-20 resize-y`} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Bill to</label>
              <input value={toName} onChange={(e) => setToName(e.target.value)} className={`${field} mb-2`} />
              <textarea value={toDetails} onChange={(e) => setToDetails(e.target.value)} className={`${field} h-20 resize-y`} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Line items</label>
            <div className="space-y-2">
              {lines.map((l) => (
                <div key={l.id} className="flex items-center gap-2">
                  <input value={l.desc} onChange={(e) => setLine(l.id, { desc: e.target.value })} placeholder="Description" className={`${fieldI} min-w-0 flex-1`} />
                  <input type="number" value={l.qty} onChange={(e) => setLine(l.id, { qty: +e.target.value })} className={`${fieldI} w-16 shrink-0`} title="Qty" />
                  <input type="number" value={l.rate} onChange={(e) => setLine(l.id, { rate: +e.target.value })} className={`${fieldI} w-24 shrink-0`} title="Rate" />
                  <button onClick={() => removeLine(l.id)} className="rounded-md px-2 py-1 text-red-500 hover:bg-red-50" aria-label="Remove">✕</button>
                </div>
              ))}
            </div>
            <button onClick={addLine} className="mt-2 text-sm font-semibold text-cyan-300">+ Add line</button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Tax %</label>
              <input type="number" value={taxPct} onChange={(e) => setTaxPct(+e.target.value)} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Accent color</label>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-10 w-full rounded-lg border border-white/10" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={`${field} h-16 resize-y`} />
          </div>

          <button onClick={() => window.print()} className="btn-primary w-full py-3 text-base">⬇ Download PDF</button>
        </div>

        {/* PREVIEW — a white paper sheet (stays light for a clean PDF) */}
        <div className="print-area rounded-2xl border border-white/10 bg-white p-10 text-slate-900 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: accent }}>{fromName || "Your Business"}</h2>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-500">{fromDetails}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-extrabold tracking-tight text-slate-900">INVOICE</p>
              <p className="mt-1 text-sm text-slate-500">{number}</p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Bill to</p>
              <p className="mt-1 font-semibold text-slate-800">{toName}</p>
              <p className="whitespace-pre-line text-sm text-slate-500">{toDetails}</p>
            </div>
            <div className="text-right text-sm">
              <p><span className="text-slate-400">Issued: </span><span className="font-medium text-slate-700">{issueDate || "—"}</span></p>
              <p className="mt-1"><span className="text-slate-400">Due: </span><span className="font-medium text-slate-700">{dueDate || "—"}</span></p>
            </div>
          </div>

          <table className="mt-8 w-full text-sm">
            <thead>
              <tr style={{ borderBottom: `2px solid ${accent}` }} className="text-left">
                <th className="pb-2 font-semibold text-slate-700">Description</th>
                <th className="pb-2 text-right font-semibold text-slate-700">Qty</th>
                <th className="pb-2 text-right font-semibold text-slate-700">Rate</th>
                <th className="pb-2 text-right font-semibold text-slate-700">Amount</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id} className="border-b border-slate-100">
                  <td className="py-2.5 text-slate-800">{l.desc || "—"}</td>
                  <td className="py-2.5 text-right text-slate-600">{l.qty}</td>
                  <td className="py-2.5 text-right text-slate-600">{fmt(l.rate)}</td>
                  <td className="py-2.5 text-right font-medium text-slate-800">{fmt((l.qty || 0) * (l.rate || 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium text-slate-800">{fmt(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Tax ({taxPct || 0}%)</span><span className="font-medium text-slate-800">{fmt(tax)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold" style={{ color: accent }}>
                <span>Total</span><span>{fmt(total)}</span>
              </div>
            </div>
          </div>

          {notes && (
            <div className="mt-10 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Notes</p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{notes}</p>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
