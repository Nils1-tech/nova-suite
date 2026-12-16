"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ToolShell } from "@/components/ToolShell";

type Item = { id: string; file: File; pages: number | null };

function human(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function PdfMergePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function add(files: FileList | null) {
    if (!files) return;
    setError(null);
    const pdfs = Array.from(files).filter((f) => f.type === "application/pdf");
    const next: Item[] = [];
    for (const file of pdfs) {
      let pages: number | null = null;
      try {
        const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        pages = doc.getPageCount();
      } catch { pages = null; }
      next.push({ id: crypto.randomUUID(), file, pages });
    }
    setItems((prev) => [...prev, ...next]);
  }

  function move(i: number, dir: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }
  function remove(id: string) {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }

  async function merge() {
    if (items.length < 2) return;
    setBusy(true);
    setError(null);
    try {
      const out = await PDFDocument.create();
      for (const it of items) {
        const src = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: true });
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "nova-merged.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not merge these files.");
    } finally {
      setBusy(false);
    }
  }

  const totalPages = items.reduce((s, x) => s + (x.pages ?? 0), 0);

  return (
    <ToolShell
      icon="📄"
      title="PDF Merge"
      description="Combine multiple PDFs into one, in any order. Runs entirely in your browser — files never leave your device."
    >
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
        className={`flex h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors ${
          dragging ? "border-brand-500 bg-brand-500/15" : "border-white/15 bg-white/5"
        }`}
      >
        <span className="text-3xl">📄</span>
        <p className="mt-2 font-semibold text-slate-200">Drop PDFs here, or click to add</p>
        <p className="text-sm text-slate-400">Add two or more · reorder below</p>
        <input type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => add(e.target.files)} />
      </label>

      {items.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              {items.length} file{items.length > 1 ? "s" : ""} · {totalPages} pages total
            </p>
            <button onClick={() => setItems([])} className="text-sm font-medium text-slate-400 hover:text-slate-100">Clear all</button>
          </div>
          <ul className="space-y-2">
            {items.map((it, i) => (
              <li key={it.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/15 text-sm font-semibold text-brand-300">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-100">{it.file.name}</p>
                  <p className="text-xs text-slate-500">{human(it.file.size)}{it.pages != null ? ` · ${it.pages} pages` : " · ⚠ unreadable"}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-md px-2 py-1 text-slate-400 hover:bg-white/10 disabled:opacity-30" aria-label="Move up">↑</button>
                  <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded-md px-2 py-1 text-slate-400 hover:bg-white/10 disabled:opacity-30" aria-label="Move down">↓</button>
                  <button onClick={() => remove(it.id)} className="rounded-md px-2 py-1 text-red-500 hover:bg-red-50" aria-label="Remove">✕</button>
                </div>
              </li>
            ))}
          </ul>

          {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button onClick={merge} disabled={items.length < 2 || busy} className="btn-primary mt-5 w-full py-3 text-base disabled:opacity-50">
            {busy ? "Merging…" : `Merge ${items.length} PDFs & download`}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
