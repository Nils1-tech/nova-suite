import Link from "next/link";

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
      <Link href="/tools" className="text-sm font-medium text-brand-600">
        ← All tools
      </Link>
      <div className="mt-4 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-3xl">
          {icon}
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1 text-slate-600">{description}</p>
        </div>
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
