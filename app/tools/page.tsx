import Link from "next/link";
import { tools } from "@/lib/tools";

export const metadata = { title: "Tools" };

const statusStyles: Record<string, string> = {
  Live: "bg-green-100 text-green-700",
  Beta: "bg-amber-100 text-amber-700",
  Soon: "bg-slate-100 text-slate-500",
};

export default function ToolsIndexPage() {
  const live = tools.filter((t) => t.status !== "Soon");
  const soon = tools.filter((t) => t.status === "Soon");

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Tools</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Free, in-browser tools for everyone — plus pro tools for teams. More ship every week.
      </p>

      <h2 className="mt-10 text-lg font-semibold text-slate-900">Available now</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {live.map((t) => (
          <Link
            key={t.slug}
            href={t.href}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <span className="text-3xl">{t.icon}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[t.status]}`}>{t.status}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-brand-700">{t.name}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-600">{t.description}</p>
            <span className="mt-4 text-sm font-semibold text-brand-600">Open →</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-slate-900">Coming soon</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {soon.map((t) => (
          <div key={t.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-6 opacity-80">
            <div className="flex items-start justify-between">
              <span className="text-3xl grayscale">{t.icon}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[t.status]}`}>{t.status}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-700">{t.name}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-500">{t.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
