"use client";

import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-sm text-slate-100">
        <code>{code}</code>
      </pre>
      <button
        onClick={copy}
        className="absolute right-2 top-2 rounded-md bg-white/10 px-2 py-1 text-xs font-medium text-white hover:bg-white/20"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
        {n}
      </span>
      <div className="min-w-0 flex-1 pb-2">
        <h3 className="mb-2 font-semibold text-slate-800">{title}</h3>
        {children}
      </div>
    </div>
  );
}

export default function AgentPage() {
  return (
    <ToolShell
      icon="🤖"
      title="Nova Agent"
      description="A self-hosted AI agent you install on your own machine. Give it a task in plain English; it plans and executes with real tools — files, shell and the web — with an approval gate so it stays safe."
    >
      {/* Hero / download */}
      <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Runs on your machine</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Download &amp; install in two minutes</h2>
            <p className="mt-1 text-sm text-slate-600">Node 18+ · works with free Groq, or any OpenAI-compatible API.</p>
          </div>
          <a href="/downloads/nova-agent.zip" download className="btn-primary px-6 py-3 text-base">
            ⬇ Download nova-agent.zip
          </a>
        </div>
      </div>

      {/* Capabilities */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          ["📂 Files", "Read, write and organize files in a workspace folder."],
          ["💻 Shell", "Run commands to build, install, git, inspect — gated by approval."],
          ["🌐 Web & APIs", "Fetch pages and call any HTTP API — email, webhooks, calendars."],
          ["📱 Telegram", "Drive it from your phone like OpenClaw. Approve risky steps in chat."],
          ["⏰ Scheduler", "Run tasks on a cron — daily summaries, health checks, reports."],
          ["🛡️ Safe by default", "Asks before risky actions. Allowlist trusted commands. --yolo for full autonomy."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-semibold text-slate-800">{t}</p>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </div>

      {/* Setup steps */}
      <div className="mt-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900">Setup</h2>

        <Step n={1} title="Unzip and install globally">
          <CodeBlock code={`unzip nova-agent.zip -d nova-agent\ncd nova-agent\nnpm install -g .`} />
        </Step>

        <Step n={2} title="Add your API key">
          <p className="mb-2 text-sm text-slate-600">
            Get a free key at{" "}
            <a className="text-brand-700 underline" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">
              console.groq.com/keys
            </a>
            , then:
          </p>
          <CodeBlock code={`nova-agent config --key gsk_your_key_here`} />
        </Step>

        <Step n={3} title="Give it a task">
          <CodeBlock code={`# one-shot\nnova-agent "summarize README.md and list any TODOs"\nnova-agent -w ~/project "run the tests and tell me what fails"\n\n# interactive session\nnova-agent`} />
        </Step>
      </div>

      {/* Power features */}
      <div className="mt-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900">Go further</h2>
        <div>
          <h3 className="mb-2 font-semibold text-slate-800">📱 Drive it from your phone (Telegram)</h3>
          <p className="mb-2 text-sm text-slate-600">
            Create a bot with <span className="font-medium">@BotFather</span>, then:
          </p>
          <CodeBlock code={`nova-agent config --telegram-token <TOKEN> --telegram-chat-id <YOUR_CHAT_ID>\nnova-agent telegram`} />
        </div>
        <div>
          <h3 className="mb-2 font-semibold text-slate-800">⏰ Schedule recurring tasks</h3>
          <CodeBlock code={`nova-agent schedule add "0 9 * * 1-5" "summarize my calendar and email it to me"\nnova-agent schedule list\nnova-agent daemon   # keep running to execute jobs`} />
        </div>
      </div>

      {/* Safety */}
      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-bold text-amber-900">Safety</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
          <li>By default the agent asks before running shell commands or writing outside the working folder.</li>
          <li>Pre-approve trusted commands in <code className="rounded bg-amber-100 px-1">~/.nova-agent/config.json</code> (the <code className="rounded bg-amber-100 px-1">allowCommands</code> list).</li>
          <li><code className="rounded bg-amber-100 px-1">--yolo</code> disables prompts for full autonomy — only on a machine you control, never exposed to the internet.</li>
        </ul>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        Prefer another provider? Point it at OpenAI or OpenRouter with{" "}
        <code className="rounded bg-slate-100 px-1">--base-url</code> and{" "}
        <code className="rounded bg-slate-100 px-1">--model</code>. Full docs are in the README inside the zip.
      </p>
    </ToolShell>
  );
}
