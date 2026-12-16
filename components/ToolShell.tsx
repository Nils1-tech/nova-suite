import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function ToolShell({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-10">
      <Link
        href="/tools"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> All tools
      </Link>
      <div className="reveal mt-5 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] text-3xl shadow-[0_0_30px_-10px_rgba(59,99,255,0.6)]">
          {icon}
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-1 max-w-2xl text-slate-400">{description}</p>
        </div>
      </div>
      <div className="reveal-2 mt-8">{children}</div>
    </div>
  );
}
