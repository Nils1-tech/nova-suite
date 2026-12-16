import Link from "next/link";
import { siteConfig } from "@/site.config";
import { Sparkles, ArrowRight, Newspaper, Zap, Globe, ShieldCheck } from "lucide-react";
import CubeHero from "./CubeHero";

const stats = [
  { icon: Zap, label: "Tools live", value: "8+" },
  { icon: Globe, label: "AI news sources", value: "7" },
  { icon: ShieldCheck, label: "Runs in-browser", value: "100%" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* animated glow blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl animate-float" />
        <div className="absolute top-10 right-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl animate-float [animation-delay:2s]" />
        <div className="absolute top-40 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-violet-500/15 blur-3xl animate-float [animation-delay:4s]" />
      </div>

      <div className="container-page py-24 text-center sm:py-32">
        <span className="chip reveal mx-auto animate-pulse-glow">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          New · Live AI news built in
        </span>

        {/* Interactive cube */}
        <div className="reveal-2 mt-12">
          <CubeHero />
        </div>

        <h1 className="reveal-3 mx-auto mt-16 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
          <span className="gradient-text">{siteConfig.tagline}</span>
        </h1>

        <p className="reveal-3 mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          {siteConfig.description}
        </p>

        <div className="reveal-4 mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href={siteConfig.cta.primary.href} className="btn-primary px-6 py-3 text-base">
            {siteConfig.cta.primary.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/news" className="btn-ghost px-6 py-3 text-base">
            <Newspaper className="h-4 w-4" />
            Read AI News
          </Link>
        </div>

        <p className="reveal-4 mt-5 text-sm text-slate-500">
          Free for the public · Built for organizations · No credit card to start
        </p>

        {/* stats */}
        <div className="reveal-4 mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="glass px-4 py-5">
              <s.icon className="mx-auto h-5 w-5 text-cyan-300" />
              <div className="mt-2 text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
