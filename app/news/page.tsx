"use client";

import { useEffect, useMemo, useState } from "react";
import { NewsCard } from "@/components/NewsCard";
import type { NewsItem } from "@/lib/rss";
import { Search, RefreshCw } from "lucide-react";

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
          <span className="chip">Live feed</span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white">
            AI <span className="gradient-text">News</span>
          </h1>
          <p className="mt-2 text-slate-400">
            A live, auto-updating feed aggregated from leading AI sources.
          </p>
        </div>
        <button onClick={load} className="btn-ghost w-fit">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Search */}
      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search headlines…"
          className="field py-2.5 pl-10"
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
                  ? "bg-gradient-to-r from-brand-500 to-cyan-400 text-white"
                  : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
              }`}
            >
              {source}
            </button>
          ))}
        </div>
      )}

      {data?.usedFallback && (
        <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
          Showing placeholder content — live feeds couldn&apos;t be reached from this
          environment. Once deployed (e.g. on Vercel), real headlines load
          automatically.
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-white/10 bg-white/5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-10 text-center text-slate-400">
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
            <p className="mt-8 text-center text-xs text-slate-500">
              {filtered.length} stories · updated{" "}
              {new Date(data.fetchedAt).toLocaleTimeString()}
            </p>
          )}
        </>
      )}
    </div>
  );
}
