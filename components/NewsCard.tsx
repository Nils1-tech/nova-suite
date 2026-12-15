import { timeAgo } from "@/lib/format";
import type { NewsItem } from "@/lib/rss";

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="truncate rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
          {item.source}
        </span>
        <time className="shrink-0 text-xs text-slate-400">
          {timeAgo(item.publishedAt)}
        </time>
      </div>
      <h3 className="mt-3 line-clamp-3 font-semibold text-slate-900 group-hover:text-brand-700">
        {item.title}
      </h3>
      {item.summary && (
        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.summary}</p>
      )}
      <span className="mt-4 text-sm font-medium text-brand-600">Read →</span>
    </a>
  );
}
