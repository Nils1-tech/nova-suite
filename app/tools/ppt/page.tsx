"use client";

import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";

type Slide = { title: string; bullets: string[] };

const THEMES = {
  Light: { bg: "FFFFFF", title: "141413", text: "444444", accent: "2442F5" },
  Midnight: { bg: "0F172A", title: "FFFFFF", text: "CBD5E1", accent: "60A5FA" },
  Clay: { bg: "FAF9F5", title: "141413", text: "4B5563", accent: "D97757" },
  Forest: { bg: "FFFFFF", title: "14532D", text: "3F6212", accent: "16A34A" },
} as const;
type ThemeName = keyof typeof THEMES;

const SAMPLE = `Welcome to Nova Suite
One platform for your team and the public
Built-in AI, free to start

The Problem
Teams juggle a dozen disconnected tools
Switching costs time and money
Nothing talks to each other

Our Solution
One suite, one login
Free tools for everyone, pro tools for teams
Live AI news and assistants built in

Next Steps
Pick a plan that fits
Invite your team
Start building today`;

function parseOutline(text: string): Slide[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length)
    .map((lines) => ({ title: lines[0], bullets: lines.slice(1) }));
}

export default function PptCreatorPage() {
  const [title, setTitle] = useState("Nova Suite");
  const [subtitle, setSubtitle] = useState("A short, sharp deck");
  const [theme, setTheme] = useState<ThemeName>("Light");
  const [outline, setOutline] = useState(SAMPLE);
  const [busy, setBusy] = useState(false);

  const slides = useMemo(() => parseOutline(outline), [outline]);
  const t = THEMES[theme];

  async function download() {
    setBusy(true);
    try {
      const mod = await import("pptxgenjs");
      const Pptx = mod.default;
      const pptx = new Pptx();
      pptx.layout = "LAYOUT_WIDE";
      const bg = { color: t.bg };

      // Title slide
      const title0 = pptx.addSlide();
      title0.background = bg;
      title0.addText(title || "Untitled", {
        x: 0.6, y: 2.3, w: 11.8, h: 1.4, fontSize: 44, bold: true, color: t.title, align: "left",
      });
      title0.addText(subtitle || "", {
        x: 0.6, y: 3.7, w: 11.8, h: 0.8, fontSize: 20, color: t.text, align: "left",
      });
      title0.addShape(pptx.ShapeType.rect, { x: 0.6, y: 2.15, w: 1.6, h: 0.08, fill: { color: t.accent } });

      // Content slides
      for (const s of slides) {
        const slide = pptx.addSlide();
        slide.background = bg;
        slide.addText(s.title, { x: 0.6, y: 0.5, w: 11.8, h: 0.9, fontSize: 30, bold: true, color: t.title });
        slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 1.35, w: 1.2, h: 0.06, fill: { color: t.accent } });
        if (s.bullets.length) {
          slide.addText(
            s.bullets.map((b) => ({ text: b, options: { bullet: { indent: 18 }, color: t.text, fontSize: 18, paraSpaceAfter: 10 } })),
            { x: 0.7, y: 1.8, w: 11.6, h: 5, valign: "top" }
          );
        }
      }

      await pptx.writeFile({ fileName: `${(title || "deck").replace(/[^\w-]+/g, "-")}.pptx` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      icon="📑"
      title="PPT Creator"
      description="Write an outline, preview your slides live, and download a ready-to-edit PowerPoint (.pptx)."
    >
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* Controls */}
        <div className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Deck title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Subtitle</label>
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Theme</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(THEMES) as ThemeName[]).map((name) => (
                <button key={name} onClick={() => setTheme(name)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${theme === name ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"}`}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Outline</label>
            <p className="mb-2 text-xs text-slate-400">First line of each block = slide title. Lines below = bullets. Leave a blank line between slides.</p>
            <textarea value={outline} onChange={(e) => setOutline(e.target.value)} className="h-72 w-full resize-y rounded-lg border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
          </div>
          <button onClick={download} disabled={busy || !slides.length} className="btn-primary w-full py-3 text-base disabled:opacity-50">
            {busy ? "Building…" : `⬇ Download .pptx (${slides.length + 1} slides)`}
          </button>
        </div>

        {/* Preview */}
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-700">Preview</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* title slide */}
            <div className="flex aspect-video flex-col justify-center rounded-xl border border-slate-200 p-5 shadow-sm" style={{ background: `#${t.bg}` }}>
              <div className="mb-2 h-1 w-10 rounded" style={{ background: `#${t.accent}` }} />
              <p className="text-lg font-bold leading-tight" style={{ color: `#${t.title}` }}>{title || "Untitled"}</p>
              <p className="mt-1 text-xs" style={{ color: `#${t.text}` }}>{subtitle}</p>
            </div>
            {/* content slides */}
            {slides.map((s, i) => (
              <div key={i} className="flex aspect-video flex-col rounded-xl border border-slate-200 p-5 shadow-sm" style={{ background: `#${t.bg}` }}>
                <p className="text-sm font-bold leading-tight" style={{ color: `#${t.title}` }}>{s.title}</p>
                <div className="mt-1 mb-2 h-0.5 w-8 rounded" style={{ background: `#${t.accent}` }} />
                <ul className="space-y-1">
                  {s.bullets.slice(0, 5).map((b, j) => (
                    <li key={j} className="flex gap-1.5 text-[11px] leading-snug" style={{ color: `#${t.text}` }}>
                      <span style={{ color: `#${t.accent}` }}>•</span>
                      <span className="line-clamp-1">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
