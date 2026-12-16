import Link from "next/link";
import { tools } from "@/lib/tools";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Tools" };

const statusStyles: Record<string, string> = {
  Live: "bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/30",
  Beta: "bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/30",
  Soon: "bg-white/5 text-slate-400 ring-1 ring-white/10",
};

export default function ToolsIndexPage() {
  const live = tools.filter((t) => t.status !== "Soon");
  const soon = tools.filter((t) => t.status === "Soon");

  return (
    <div className="container-page py-14">
      <span className="chip">Tools</span>
      <h1 className="reveal mt-4 text-4xl font-extrabold tracking-tight text-white">
        The <span className="gradient-text">toolkit</span>
      </h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Free, in-browser tools for everyone — plus pro tools for teams. More ship every week.
      </p>

      <h2 className="mt-12 text-lg font-semibold text-white">Available now</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {live.map((t) => (
          <Link
            key={t.slug}
            href={t.href}
            className="group glass glass-hover relative flex flex-col overflow-hidden p-6"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/0 blur-2xl transition-all duration-500 group-hover:bg-brand-500/20" />
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-2xl transition-transform duration-300 group-hover:scale-110">
                {t.icon}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[t.status]}`}>{t.status}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">{t.name}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-400">{t.description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300">
              Open <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mt-14 text-lg font-semibold text-white">Coming soon</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {soon.map((t) => (
          <div key={t.slug} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-6 opacity-70">
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-2xl grayscale">{t.icon}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[t.status]}`}>{t.status}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-200">{t.name}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-500">{t.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
