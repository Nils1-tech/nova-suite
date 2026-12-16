import Link from "next/link";
import { siteConfig } from "@/site.config";
import { ArrowRight, Sparkles, Terminal, CheckCircle2, Cpu } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[120px]" />

      <div className="container-page relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        {/* Left: copy */}
        <div>
          <span className="chip reveal">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Your AI coworker
          </span>

          <h1 className="reveal-2 mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Assign the task.
            <br />
            <span className="gradient-text">Nova does the work.</span>
          </h1>

          <p className="reveal-3 mt-6 max-w-xl text-lg text-slate-400">
            Nova reads your email and drafts replies, analyzes your data and
            forecasts outcomes, generates images, and plugs into your tools over
            MCP — on any model you choose: Claude, GPT, DeepSeek, Gemini and
            300+ more, or let Nova pick automatically.
          </p>

          <div className="reveal-4 mt-8 flex flex-wrap gap-3">
            <Link href={siteConfig.cta.primary.href} className="btn-primary px-6 py-3 text-base">
              {siteConfig.cta.primary.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#skills" className="btn-ghost px-6 py-3 text-base">
              See what it can do
            </Link>
          </div>

          <div className="reveal-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300" /> Free with your own model key
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-cyan-300" /> 300+ models · switch anytime
            </span>
          </div>
        </div>

        {/* Right: animated "Nova at work" mockup */}
        <div className="reveal-3 relative">
          <div className="glass relative overflow-hidden p-5 shadow-2xl">
            {/* window chrome */}
            <div className="mb-4 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400/70" />
              <span className="h-3 w-3 rounded-full bg-amber-400/70" />
              <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
              <span className="ml-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Terminal className="h-3.5 w-3.5" /> nova · workspace
              </span>
            </div>

            {/* user task */}
            <div className="mb-3 flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-500/20 px-4 py-2.5 text-sm text-slate-100 ring-1 ring-brand-400/30">
                Forecast next quarter&apos;s sales from this spreadsheet and draft
                an email to the team.
              </div>
            </div>

            {/* nova steps */}
            <div className="space-y-2.5">
              <Step delay="0s" label="Reading dataset — 240 rows, 5 columns" />
              <Step delay=".4s" label="linear_forecast(Sales, 3) → R² 0.94" tool />
              <Step delay=".8s" label="Trend up 12% · forecast [1.8M, 2.0M, 2.2M]" />
              <Step delay="1.2s" label="create_draft → saved to Gmail for review" tool />
              <div
                className="flex items-start gap-2 rounded-xl bg-white/[0.04] px-3 py-2.5 text-sm text-slate-200"
                style={{ animation: "fade-up .5s both", animationDelay: "1.6s" }}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Done. Q3 is trending <b className="text-white">+12%</b>. Draft is
                  in your inbox, ready to review.
                </span>
              </div>
            </div>
          </div>

          {/* floating accents */}
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 animate-float rounded-2xl bg-gradient-to-br from-brand-500/30 to-cyan-400/20 blur-xl" />
          <div className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 animate-float rounded-full bg-violet-500/20 blur-2xl [animation-delay:1s]" />
        </div>
      </div>
    </section>
  );
}

function Step({ label, tool, delay }: { label: string; tool?: boolean; delay: string }) {
  return (
    <div
      className="flex items-center gap-2 text-sm"
      style={{ animation: "fade-up .5s both", animationDelay: delay }}
    >
      <span
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
          tool ? "bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/30" : "bg-white/5 text-slate-400"
        }`}
      >
        {tool ? "fn" : "›"}
      </span>
      <span className={tool ? "font-mono text-xs text-cyan-200/90" : "text-slate-400"}>{label}</span>
    </div>
  );
}
