import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/rss";
import { ArrowUpRight } from "lucide-react";

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group glass glass-hover flex flex-col p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="truncate rounded-md bg-brand-500/15 px-2 py-0.5 text-xs font-semibold text-brand-300 ring-1 ring-brand-400/20">
          {item.source}
        </span>
        <time className="shrink-0 text-xs text-slate-500">
          {timeAgo(item.publishedAt)}
        </time>
      </div>
      <h3 className="mt-3 line-clamp-3 font-semibold text-white transition-colors group-hover:text-brand-200">
        {item.title}
      </h3>
      {item.summary && (
        <p className="mt-2 line-clamp-3 text-sm text-slate-400">{item.summary}</p>
      )}
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-cyan-300">
        Read <ArrowUpRight className="h-3.5 w-3.5" />
      </span>
    </a>
  );
}
