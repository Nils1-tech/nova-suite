"use client";

import { useEffect, useMemo, useState } from "react";
import { NewsCard } from "@/components/NewsCard";
import type { NewsItem } from "@/lib/rss";

type ApiResponse = {
  items: NewsItem[];
  sources: string[];
  fetchedAt: string;
  usedFallback: boolean;
};

export default function NewsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<string>("All");
  const [query, setQuery] = useState("");

  async function load() {
    try {
      setError(null);
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const json: ApiResponse = await res.json();
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load news");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // Auto-refresh every 15 minutes while the tab is open.
    const id = setInterval(load, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.items.filter((item) => {
      const sourceOk = activeSource === "All" || item.source === activeSource;
      const q = query.trim().toLowerCase();
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return sourceOk && queryOk;
    });
  }, [data, activeSource, query]);

  return (
    <div className="container-page py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            AI News
          </h1>
          <p className="mt-2 text-slate-600">
            A live, auto-updating feed aggregated from leading AI sources.
          </p>
        </div>
        <button onClick={load} className="btn-ghost w-fit">
          ↻ Refresh
        </button>
      </div>

      {/* Search */}
      <div className="mt-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search headlines…"
          className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {/* Source filters */}
      {data && data.sources.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {["All", ...data.sources].map((source) => (
            <button
              key={source}
              onClick={() => setActiveSource(source)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                activeSource === source
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {source}
            </button>
          ))}
        </div>
      )}

      {data?.usedFallback && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Showing placeholder content — live feeds couldn't be reached from this
          environment. Once deployed (e.g. on Vercel), real headlines load
          automatically.
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-100 bg-slate-50"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-10 text-center text-slate-500">
          No stories match your filters.
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
          {data && (
            <p className="mt-8 text-center text-xs text-slate-400">
              {filtered.length} stories · updated{" "}
              {new Date(data.fetchedAt).toLocaleTimeString()}
            </p>
          )}
        </>
      )}
    </div>
  );
}
