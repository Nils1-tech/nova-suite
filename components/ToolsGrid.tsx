import Link from "next/link";
import { tools } from "@/lib/tools";
import { ArrowUpRight } from "lucide-react";

const statusStyles: Record<string, string> = {
  Live: "bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/30",
  Beta: "bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/30",
  Soon: "bg-white/5 text-slate-400 ring-1 ring-white/10",
};

const audienceStyles: Record<string, string> = {
  Public: "text-sky-300 ring-sky-400/30",
  Org: "text-violet-300 ring-violet-400/30",
  Both: "text-slate-300 ring-white/10",
};

export function ToolsGrid() {
  return (
    <section id="tools" className="container-page py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span className="chip mx-auto">The suite</span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Everything in <span className="gradient-text">one place</span>
        </h2>
        <p className="mt-3 text-slate-400">
          A growing set of tools — some open to everyone, some built for your
          organization. Launch any of them from one dashboard.
        </p>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.status === "Soon" ? "/tools" : tool.href}
            className="group glass glass-hover relative flex flex-col overflow-hidden p-6"
          >
            {/* hover glow */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/0 blur-2xl transition-all duration-500 group-hover:bg-brand-500/20" />

            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-2xl transition-transform duration-300 group-hover:scale-110">
                {tool.icon}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[tool.status]}`}>
                {tool.status}
              </span>
            </div>

            <h3 className="mt-4 flex items-center gap-1 text-lg font-semibold text-white">
              {tool.name}
              <ArrowUpRight className="h-4 w-4 text-slate-500 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </h3>
            <p className="mt-1 flex-1 text-sm text-slate-400">{tool.description}</p>

            <div className="mt-5 flex items-center gap-2">
              <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${audienceStyles[tool.audience]}`}>
                {tool.audience === "Both" ? "Public + Org" : tool.audience}
              </span>
              <span className="text-xs text-slate-600">{tool.category}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
