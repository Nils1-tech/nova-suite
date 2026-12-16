"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { tools, type Tool } from "@/lib/tools";
import { ArrowRight, ArrowLeft, Lock } from "lucide-react";

function DashboardInner() {
  const params = useSearchParams();
  const initial = params.get("tool") ?? tools[0]?.slug;
  const [active, setActive] = useState<string>(initial ?? "");

  const current: Tool | undefined =
    tools.find((t) => t.slug === active) ?? tools[0];

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <span className="chip">Workspace</span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-slate-400">
          Your workspace. Pick a tool to get started.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="glass h-fit p-3">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tools
          </p>
          <nav className="flex flex-col gap-1">
            {tools.map((tool) => (
              <button
                key={tool.slug}
                onClick={() => setActive(tool.slug)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  current?.slug === tool.slug
                    ? "bg-brand-500/15 text-white ring-1 ring-brand-400/30"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-lg">{tool.icon}</span>
                <span className="flex-1">{tool.name}</span>
                {tool.status !== "Live" && (
                  <span className="text-[10px] font-semibold uppercase text-slate-500">
                    {tool.status}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Workspace */}
        <section className="glass p-8">
          {current ? (
            <>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] text-3xl shadow-[0_0_30px_-10px_rgba(59,99,255,0.6)]">
                  {current.icon}
                </span>
                <div>
                  <h2 className="text-2xl font-bold text-white">{current.name}</h2>
                  <p className="text-slate-400">{current.description}</p>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
                {current.status === "Soon" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
                      <Lock className="h-3 w-3" /> Coming soon
                    </span>
                    <p className="mt-4 text-slate-400">
                      <strong className="text-slate-200">{current.name}</strong> is in the works — it&apos;ll appear here the moment it ships.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-slate-300">
                      Launch the full <strong className="text-white">{current.name}</strong> workspace.
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {current.status === "Beta"
                        ? "Beta — needs a free Groq key configured on the server."
                        : "Runs entirely in your browser."}
                    </p>
                    <Link href={current.href} className="btn-primary mt-6">
                      Open {current.name} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-400">No tool selected.</p>
          )}

          <div className="mt-6">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back to all tools
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<div className="container-page py-10 text-slate-400">Loading…</div>}
    >
      <DashboardInner />
    </Suspense>
  );
}
