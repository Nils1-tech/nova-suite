import Link from "next/link";
import { siteConfig } from "@/site.config";
import { ArrowRight, Sparkles, CheckCircle2, Cpu, ChevronDown } from "lucide-react";

const chatModels = ["DeepSeek", "GPT-4o", "Claude", "Qwen", "Gemini", "Llama"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[120px]" />

      <div className="container-page relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        {/* Left: copy */}
        <div>
          <span className="chip reveal">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Every AI model, one chat
          </span>

          <h1 className="reveal-2 mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Chat with every AI.
            <br />
            <span className="gradient-text">One place.</span>
          </h1>

          <p className="reveal-3 mt-6 max-w-xl text-lg text-slate-400">
            DeepSense puts the best models — GPT, Claude, DeepSeek, Gemini, Qwen,
            Llama — in a single chat. Switch anytime, or let it auto-pick the best
            one for each question. Build your own bots. Get real work done.
          </p>

          <div className="reveal-4 mt-8 flex flex-wrap gap-3">
            <Link href={siteConfig.cta.primary.href} className="btn-primary px-6 py-3 text-base">
              {siteConfig.cta.primary.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#skills" className="btn-ghost px-6 py-3 text-base">
              See the models
            </Link>
          </div>

          <div className="reveal-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300" /> Free to start
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-cyan-300" /> Many models · switch anytime
            </span>
          </div>
        </div>

        {/* Right: chat mockup with a model switcher */}
        <div className="reveal-3 relative">
          <div className="glass relative overflow-hidden p-5 shadow-2xl">
            {/* model switcher bar */}
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                ✨ Auto
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                {chatModels.map((m) => (
                  <span key={m} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* user message */}
            <div className="mb-3 flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-500/20 px-4 py-2.5 text-sm text-slate-100 ring-1 ring-brand-400/30">
                Compare DeepSeek and GPT-4o for coding, in 2 lines.
              </div>
            </div>

            {/* assistant message */}
            <div
              className="flex gap-2.5"
              style={{ animation: "fade-up .5s both", animationDelay: ".3s" }}
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 text-xs font-bold text-white">
                D
              </span>
              <div className="min-w-0">
                <div className="rounded-2xl rounded-tl-sm bg-white/[0.05] px-4 py-2.5 text-sm text-slate-200">
                  DeepSeek-V3 is strongest on hard algorithmic coding and is cheaper;
                  GPT-4o is faster and better at tooling &amp; broad tasks. Pick DeepSeek
                  for depth, GPT-4o for speed.
                </div>
                <p className="mt-1.5 flex items-center gap-1 pl-1 text-[11px] text-slate-500">
                  <Cpu className="h-3 w-3" /> Auto · answered with DeepSeek V3
                </p>
              </div>
            </div>

            {/* composer */}
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-500">
              Message DeepSense…
              <span className="ml-auto rounded-md bg-gradient-to-r from-brand-500 to-cyan-400 px-2.5 py-1 text-xs font-semibold text-white">
                Send
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 animate-float rounded-2xl bg-gradient-to-br from-brand-500/30 to-cyan-400/20 blur-xl" />
          <div className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 animate-float rounded-full bg-violet-500/20 blur-2xl [animation-delay:1s]" />
        </div>
      </div>
    </section>
  );
}
