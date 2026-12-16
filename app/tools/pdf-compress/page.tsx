"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ToolShell } from "@/components/ToolShell";

type Level = "high" | "balanced" | "low";

const LEVELS: Record<Level, { label: string; hint: string; scale: number; quality: number }> = {
  high: { label: "Smaller file", hint: "Lowest size · ~72 dpi", scale: 1.0, quality: 0.5 },
  balanced: { label: "Balanced", hint: "Good size & clarity · ~100 dpi", scale: 1.4, quality: 0.65 },
  low: { label: "Better quality", hint: "Crisp · ~130 dpi", scale: 1.8, quality: 0.82 },
};

function human(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function PdfCompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<Level>("balanced");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<{ url: string; size: number; name: string } | null>(null);

  function pick(files: FileList | null) {
    setError(null);
    setResult(null);
    const f = files && Array.from(files).find((x) => x.type === "application/pdf");
    if (!f) {
      if (files && files.length) setError("Please choose a PDF file.");
      return;
    }
    setFile(f);
  }

  async function compress() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(0);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();

      const data = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data }).promise;
      const out = await PDFDocument.create();
      const cfg = LEVELS[level];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const base = page.getViewport({ scale: 1 }); // points
        const vp = page.getViewport({ scale: cfg.scale }); // pixels to render

        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(vp.width);
        canvas.height = Math.ceil(vp.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas not available in this browser.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;

        const jpegUrl = canvas.toDataURL("image/jpeg", cfg.quality);
        const jpeg = await out.embedJpg(jpegUrl);
        const p = out.addPage([base.width, base.height]);
        p.drawImage(jpeg, { x: 0, y: 0, width: base.width, height: base.height });

        page.cleanup();
        setProgress(Math.round((i / doc.numPages) * 100));
      }

      const bytes = await out.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setResult({ url, size: blob.size, name: file.name.replace(/\.pdf$/i, "") + "-compressed.pdf" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not compress this PDF.");
    } finally {
      setBusy(false);
    }
  }

  const saved = result && file ? 1 - result.size / file.size : 0;

  return (
    <ToolShell
      icon="🗜️"
      title="PDF Compress"
      description="Shrink large PDFs to fit email and upload limits. Runs entirely in your browser — files never leave your device."
    >
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}
        className={`flex h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors ${
          dragging ? "border-brand-500 bg-brand-500/15" : "border-white/15 bg-white/5"
        }`}
      >
        <span className="text-3xl">🗜️</span>
        <p className="mt-2 font-semibold text-slate-200">
          {file ? "Choose a different PDF" : "Drop a PDF here, or click to choose"}
        </p>
        <p className="text-sm text-slate-400">One file at a time</p>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => pick(e.target.files)} />
      </label>

      {file && (
        <div className="mt-6">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-xl">📄</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">{file.name}</p>
              <p className="text-xs text-slate-500">{human(file.size)}</p>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-slate-200">Compression level</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(LEVELS) as Level[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setLevel(k)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    level === k ? "border-brand-500 bg-brand-500/15" : "border-white/10 bg-white/5 hover:border-white/15"
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-100">{LEVELS[k].label}</span>
                  <span className="block text-xs text-slate-400">{LEVELS[k].hint}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Tip: This re-renders each page as an image, so it shrinks scanned and image-heavy PDFs the most.
            Selectable text becomes part of the image — great for sharing, not for further editing.
          </p>

          {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          {!result && (
            <button onClick={compress} disabled={busy} className="btn-primary mt-5 w-full py-3 text-base disabled:opacity-50">
              {busy ? `Compressing… ${progress}%` : "Compress PDF"}
            </button>
          )}

          {result && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-slate-400">{human(file.size)} → <span className="font-semibold text-slate-100">{human(result.size)}</span></p>
                  <p className={`text-lg font-bold ${saved > 0 ? "text-emerald-700" : "text-slate-300"}`}>
                    {saved > 0 ? `${(saved * 100).toFixed(0)}% smaller` : "No size reduction — try a smaller level"}
                  </p>
                </div>
                <a href={result.url} download={result.name} className="btn-primary px-5 py-2.5">Download</a>
              </div>
              {saved <= 0 && (
                <p className="mt-2 text-xs text-slate-400">
                  Some PDFs (mostly plain text) are already small; rasterizing can&apos;t beat them. The original is unchanged.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </ToolShell>
  );
}
