"use client";

import { useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";

function human(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function TranscribePage() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);

  // recording
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const f = new File([blob], `recording-${Date.now()}.webm`, { type: "audio/webm" });
        setFile(f);
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
      setSecs(0);
      timerRef.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } catch {
      setError("Couldn't access the microphone. Check your browser permissions.");
    }
  }
  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  async function transcribe() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setText("");
    try {
      const form = new FormData();
      form.append("file", file);
      if (language.trim()) form.append("language", language.trim());
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setText(data.text || "(No speech detected.)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transcript.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <ToolShell
      icon="🎧"
      title="Transcriber"
      description="Turn audio or video into text. Upload a file or record from your mic — get a clean, editable transcript."
    >
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* INPUT */}
        <div className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) setFile(f); }}
            className={`flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors ${
              dragging ? "border-brand-500 bg-brand-50" : "border-slate-300 bg-slate-50"
            }`}
          >
            <span className="text-3xl">🎧</span>
            <p className="mt-2 text-sm font-semibold text-slate-700">Drop audio/video, or click</p>
            <p className="text-xs text-slate-500">MP3, WAV, M4A, MP4, WebM · up to 25 MB</p>
            <input type="file" accept="audio/*,video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
          </label>

          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">or record</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {!recording ? (
            <button onClick={startRecording} className="btn-ghost w-full">● Record from mic</button>
          ) : (
            <button onClick={stopRecording} className="btn w-full bg-red-600 text-white hover:bg-red-700">
              ■ Stop · {mm}:{ss}
            </button>
          )}

          {file && (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium text-slate-700">{file.name}</span>
              <span className="ml-2 shrink-0 text-slate-400">{human(file.size)}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Language (optional)
            </label>
            <input
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="auto-detect — or e.g. en, hi, es"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <button onClick={transcribe} disabled={!file || loading || recording} className="btn-primary w-full py-3 text-base disabled:opacity-50">
            {loading ? "Transcribing…" : "Transcribe"}
          </button>
        </div>

        {/* OUTPUT */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Transcript</span>
            {text && (
              <div className="flex gap-2">
                <button onClick={copy} className="btn-ghost px-4 py-1.5 text-sm">{copied ? "Copied ✓" : "Copy"}</button>
                <button onClick={download} className="btn-primary px-4 py-1.5 text-sm">Download .txt</button>
              </div>
            )}
          </div>

          {error && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}

          {loading && (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${95 - i * 7}%` }} />
              ))}
            </div>
          )}

          {!loading && !error && !text && (
            <div className="flex flex-1 items-center justify-center py-16 text-center text-slate-400">
              <p>Add a file or record, then hit Transcribe.<br />Your transcript appears here.</p>
            </div>
          )}

          {text && (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[340px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          )}
          {text && <p className="mt-2 text-xs text-slate-400">Editable — fix any names or punctuation before you copy.</p>}
        </div>
      </div>
    </ToolShell>
  );
}
