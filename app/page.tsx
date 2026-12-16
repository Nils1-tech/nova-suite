import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ToolsGrid } from "@/components/ToolsGrid";
import { Pricing } from "@/components/Pricing";
import { NewsCard } from "@/components/NewsCard";
import { getAggregatedNews } from "@/lib/rss";

// Re-render the home page (incl. news preview) every 15 minutes.
export const revalidate = 900;

export default async function HomePage() {
  const { items } = await getAggregatedNews();
  const preview = items.slice(0, 3);

  return (
    <>
      <Hero />
      <ToolsGrid />

      {/* Live AI news preview */}
      <section className="container-page py-24">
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
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to get started?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Join individuals and organizations using the suite every day — and
            stay on top of AI while you&apos;re at it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard" className="btn-primary px-6 py-3 text-base">
              Open the dashboard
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
