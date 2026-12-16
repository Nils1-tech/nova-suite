import Link from "next/link";
import { siteConfig } from "@/site.config";
import { Check, Sparkles } from "lucide-react";

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip mx-auto">Pricing</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Simple pricing for <span className="gradient-text">everyone</span>
          </h2>
          <p className="mt-3 text-slate-400">
            Free for the public. Scales with your organization.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {siteConfig.pricing.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-8 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 ${
                plan.highlighted
                  ? "border-brand-400/50 bg-white/[0.06] shadow-[0_0_60px_-15px_rgba(59,99,255,0.6)]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20"
              }`}
            >
              {plan.highlighted && (
                <>
                  <div className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-brand-400 to-transparent" />
                  <span className="mb-4 inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-brand-500 to-cyan-400 px-3 py-1 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" /> Most popular
                  </span>
                </>
              )}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                <span className="text-sm text-slate-500">/ {plan.period}</span>
              </div>
              <p className="mt-3 text-sm text-slate-400">{plan.description}</p>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`mt-8 ${plan.highlighted ? "btn-primary" : "btn-ghost"}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
