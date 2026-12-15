"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { tools, type Tool } from "@/lib/tools";

function DashboardInner() {
  const params = useSearchParams();
  const initial = params.get("tool") ?? tools[0]?.slug;
  const [active, setActive] = useState<string>(initial ?? "");

  const current: Tool | undefined =
    tools.find((t) => t.slug === active) ?? tools[0];

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-slate-600">
          Your workspace. Pick a tool to get started.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Tools
          </p>
          <nav className="flex flex-col gap-1">
            {tools.map((tool) => (
              <button
                key={tool.slug}
                onClick={() => setActive(tool.slug)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  current?.slug === tool.slug
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="text-lg">{tool.icon}</span>
                <span className="flex-1">{tool.name}</span>
                {tool.status !== "Live" && (
                  <span className="text-[10px] font-semibold uppercase text-slate-400">
                    {tool.status}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Workspace */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8">
          {current ? (
            <>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-3xl">
                  {current.icon}
                </span>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {current.name}
                  </h2>
                  <p className="text-slate-600">{current.description}</p>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <p className="text-slate-500">
                  This is where the <strong>{current.name}</strong> tool UI
                  lives.
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Build out this panel with the tool's real functionality, wire
                  it to your backend, and gate org-only tools behind auth.
                </p>
                {current.status !== "Live" && (
                  <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    {current.status} — coming soon
                  </span>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-500">No tool selected.</p>
          )}

          <div className="mt-6">
            <Link href="/#tools" className="text-sm font-medium text-brand-600">
              ← Back to all tools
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
      fallback={<div className="container-page py-10 text-slate-500">Loading…</div>}
    >
      <DashboardInner />
    </Suspense>
  );
}
