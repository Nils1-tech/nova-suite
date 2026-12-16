"use client";

import { useEffect, useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";

type Fmt = "image/jpeg" | "image/png" | "image/webp";

function human(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ImageToolPage() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [fmt, setFmt] = useState<Fmt>("image/jpeg");
  const [quality, setQuality] = useState(0.85);
  const [outUrl, setOutUrl] = useState<string>("");
  const [outSize, setOutSize] = useState(0);
  const aspect = useRef(1);
  const [dragging, setDragging] = useState(false);

  function load(f: File) {
    if (!f.type.startsWith("image/")) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    const image = new Image();
    image.onload = () => {
      aspect.current = image.width / image.height;
      setImg(image);
      setWidth(image.width);
      setHeight(image.height);
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  // Re-render output whenever settings change
  useEffect(() => {
    if (!img || !width || !height) return;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (fmt === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setOutUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        setOutSize(blob.size);
      },
      fmt,
      fmt === "image/png" ? undefined : quality
    );
  }, [img, width, height, fmt, quality]);

  function setW(v: number) {
    setWidth(v);
    if (lockAspect) setHeight(Math.round(v / aspect.current));
  }
  function setH(v: number) {
    setHeight(v);
    if (lockAspect) setWidth(Math.round(v * aspect.current));
  }
  function scale(pct: number) {
    if (!img) return;
    setWidth(Math.round(img.width * pct));
    setHeight(Math.round(img.height * pct));
  }

  const ext = fmt === "image/jpeg" ? "jpg" : fmt === "image/png" ? "png" : "webp";
  const field =
    "rounded-lg border border-white/10 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <ToolShell
      icon="🖼️"
      title="Image Editor — resize, convert & compress"
      description="Resize, change format (JPG/PNG/WebP) and compress images. Everything runs in your browser — your files never leave your device."
    >
      {!img ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) load(f);
          }}
          className={`flex h-72 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            dragging ? "border-brand-500 bg-brand-500/15" : "border-white/15 bg-white/5"
          }`}
        >
          <span className="text-4xl">🖼️</span>
          <p className="mt-3 font-semibold text-slate-200">Drop an image here, or click to choose</p>
          <p className="mt-1 text-sm text-slate-400">JPG, PNG, WebP, GIF · nothing is uploaded</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f); }}
          />
        </label>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Controls */}
          <div className="h-fit space-y-5 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Dimensions (px)</p>
              <div className="mt-2 flex items-center gap-2">
                <input type="number" value={width} onChange={(e) => setW(+e.target.value)} className={`${field} w-24`} />
                <span className="text-slate-500">×</span>
                <input type="number" value={height} onChange={(e) => setH(+e.target.value)} className={`${field} w-24`} />
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm text-slate-200">
                <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} /> Lock aspect ratio
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {[0.25, 0.5, 0.75, 1].map((p) => (
                  <button key={p} onClick={() => scale(p)} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10">
                    {p * 100}%
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Format</p>
              <select value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)} className={`${field} mt-2 w-full`}>
                <option value="image/jpeg">JPG (smallest, no transparency)</option>
                <option value="image/webp">WebP (small, transparency)</option>
                <option value="image/png">PNG (lossless, transparency)</option>
              </select>
            </div>
            {fmt !== "image/png" && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Quality · {Math.round(quality * 100)}%
                </p>
                <input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} className="mt-2 w-full accent-brand-600" />
              </div>
            )}
            <div className="rounded-xl bg-white/5 p-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Original</span><span className="font-medium">{file && human(file.size)}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">New</span><span className="font-medium text-brand-300">{human(outSize)}</span></div>
              {file && outSize > 0 && (
                <div className="flex justify-between"><span className="text-slate-400">Saved</span><span className="font-medium text-green-600">{Math.max(0, Math.round((1 - outSize / file.size) * 100))}%</span></div>
              )}
            </div>
            <div className="flex gap-2">
              <a href={outUrl} download={`nova-image.${ext}`} className="btn-primary flex-1">Download</a>
              <button onClick={() => { setImg(null); setFile(null); setOutUrl(""); }} className="btn-ghost">Reset</button>
            </div>
          </div>
          {/* Preview */}
          <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:24px_24px] p-4">
            {outUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={outUrl} alt="preview" className="max-h-[520px] max-w-full rounded-lg shadow" />
            )}
          </div>
        </div>
      )}
    </ToolShell>
  );
}
