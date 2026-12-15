import Link from "next/link";
import { siteConfig } from "@/site.config";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(59,99,255,0.18), rgba(255,255,255,0) 70%)",
        }}
      />
      <div className="container-page py-20 text-center sm:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          ◆ New · Live AI news built in
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          {siteConfig.tagline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          {siteConfig.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href={siteConfig.cta.primary.href} className="btn-primary px-6 py-3 text-base">
            {siteConfig.cta.primary.label}
          </Link>
          <Link href="/news" className="btn-ghost px-6 py-3 text-base">
            Read AI News →
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-400">
          Free for the public · Built for organizations · No credit card to start
        </p>
      </div>
    </section>
  );
}
