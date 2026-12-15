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
      <section className="container-page py-20">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Latest in AI
            </h2>
            <p className="mt-2 text-slate-600">
              A live feed of what's happening across the AI world.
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
      <section className="container-page py-20">
        <div className="rounded-3xl bg-brand-600 px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to get started?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Join individuals and organizations using the suite every day — and
            stay on top of AI while you're at it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="btn bg-white px-6 py-3 text-base text-brand-700 hover:bg-brand-50"
            >
              Open the dashboard
            </Link>
            <Link
              href="/news"
              className="btn border border-white/40 px-6 py-3 text-base text-white hover:bg-white/10"
            >
              Browse AI news
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
