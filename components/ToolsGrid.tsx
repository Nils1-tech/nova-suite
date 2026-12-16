import Link from "next/link";
import { tools } from "@/lib/tools";

const statusStyles: Record<string, string> = {
  Live: "bg-green-100 text-green-700",
  Beta: "bg-amber-100 text-amber-700",
  Soon: "bg-slate-100 text-slate-500",
};

const audienceStyles: Record<string, string> = {
  Public: "border-sky-200 text-sky-700",
  Org: "border-violet-200 text-violet-700",
  Both: "border-slate-200 text-slate-600",
};

export function ToolsGrid() {
  return (
    <section id="tools" className="container-page py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          The suite
        </h2>
        <p className="mt-3 text-slate-600">
          A growing set of tools — some open to everyone, some built for your
          organization. Launch any of them from one dashboard.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.status === "Soon" ? "/tools" : tool.href}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <span className="text-3xl">{tool.icon}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[tool.status]}`}
              >
                {tool.status}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-brand-700">
              {tool.name}
            </h3>
            <p className="mt-1 flex-1 text-sm text-slate-600">{tool.description}</p>
            <div className="mt-4 flex items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-medium ${audienceStyles[tool.audience]}`}
              >
                {tool.audience === "Both" ? "Public + Org" : tool.audience}
              </span>
              <span className="text-xs text-slate-400">{tool.category}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
