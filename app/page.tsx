import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Pricing } from "@/components/Pricing";
import { NewsCard } from "@/components/NewsCard";
import { getAggregatedNews } from "@/lib/rss";
import {
  Mail,
  LineChart,
  Image as ImageIcon,
  Plug,
  MessagesSquare,
  ArrowRight,
} from "lucide-react";

// Re-render the home page (incl. news preview) every 15 minutes.
export const revalidate = 900;

const skills = [
  {
    icon: MessagesSquare,
    name: "Task coworker",
    desc: "Assign a task in plain English. Nova plans, uses its tools, and shows the outcome step by step.",
  },
  {
    icon: Mail,
    name: "Email assistant",
    desc: "Connect Gmail. Nova reads your inbox, summarizes threads, and drafts replies — you review and send.",
  },
  {
    icon: LineChart,
    name: "Data analysis & forecasting",
    desc: "Upload a spreadsheet. Nova computes precise stats, finds correlations, and forecasts with R² you can trust.",
  },
  {
    icon: ImageIcon,
    name: "Image generation",
    desc: "Describe what you need and Nova creates it — concepts, mockups, illustrations, right in the chat.",
  },
  {
    icon: Plug,
    name: "MCP connections",
    desc: "Plug Nova into external tools over MCP so it can act in the systems you already use.",
  },
];

export default async function HomePage() {
  const { items } = await getAggregatedNews();
  const preview = items.slice(0, 3);

  return (
    <>
      <Hero />

      {/* Skills */}
      <section id="skills" className="container-page py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip mx-auto">Skills</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            One coworker, <span className="gradient-text">many talents</span>
          </h2>
          <p className="mt-3 text-slate-400">
            Nova is a single assistant with a growing set of hands. Turn on the
            skills you need; it decides when to use each one.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => (
            <div key={s.name} className="glass glass-hover p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-cyan-400/10 text-cyan-300 ring-1 ring-white/10">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-white">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </div>
          ))}

          <Link
            href="/workspace"
            className="group flex flex-col justify-between rounded-2xl border border-brand-400/40 bg-gradient-to-br from-brand-600/20 to-cyan-500/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/70"
          >
            <div>
              <h3 className="text-lg font-semibold text-white">Open the workspace</h3>
              <p className="mt-2 text-sm text-slate-300">
                Pick your model, switch on skills, and give Nova its first task.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300">
              Get started
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* Live AI news preview */}
      <section className="container-page py-12">
        <div className="flex items-end justify-between">
          <div>
            <span className="chip">Live feed</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Latest in <span className="gradient-text">AI</span>
            </h2>
            <p className="mt-2 text-slate-400">
              A live feed of what&apos;s happening across the AI world.
            </p>
          </div>
          <Link href="/news" className="btn-ghost hidden sm:inline-flex">
            View all news →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {preview.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>

        <div className="mt-6 sm:hidden">
          <Link href="/news" className="btn-ghost w-full">
            View all news →
          </Link>
        </div>
      </section>

      <Pricing />

      {/* Final CTA */}
      <section className="container-page py-24">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 px-8 py-16 text-center">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-600/30 via-violet-600/20 to-cyan-500/20" />
          <div className="pointer-events-none absolute -bottom-20 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/25 blur-3xl" />
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Meet your new coworker
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Give Nova a task and watch it work — analysis, email, images and more,
            on the model you choose.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/workspace" className="btn-primary px-6 py-3 text-base">
              Open workspace
            </Link>
            <Link href="/news" className="btn-ghost px-6 py-3 text-base">
              Browse AI news
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
