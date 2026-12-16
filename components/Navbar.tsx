import Link from "next/link";
import { siteConfig } from "@/site.config";
import { Hexagon, ArrowRight } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5 font-bold text-white">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-cyan-400 text-white shadow-[0_0_20px_-2px_rgba(59,99,255,0.8)]">
            <Hexagon className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="text-lg tracking-tight">{siteConfig.name}</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href={siteConfig.cta.secondary.href} className="hidden btn-ghost sm:inline-flex">
            {siteConfig.cta.secondary.label}
          </Link>
          <Link href={siteConfig.cta.primary.href} className="btn-primary">
            {siteConfig.cta.primary.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
