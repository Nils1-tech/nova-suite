import { XMLParser } from "fast-xml-parser";
import { newsSources, type NewsSource } from "./news-sources";

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null; // ISO string
  summary: string;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
});

function stripHtml(input: string): string {
  return input
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function pickText(node: unknown): string {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (typeof obj["#text"] === "string") return obj["#text"] as string;
  }
  return String(node);
}

function parseDate(raw: string | undefined): string | null {
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

/** Parse a single RSS 2.0 or Atom feed body into NewsItems. */
export function parseFeed(xml: string, sourceName: string): NewsItem[] {
  let doc: any;
  try {
    doc = parser.parse(xml);
  } catch {
    return [];
  }

  const items: NewsItem[] = [];

  // RSS 2.0: rss > channel > item[]
  const rssItems = toArray(doc?.rss?.channel?.item);
  for (const it of rssItems) {
    const title = stripHtml(pickText(it?.title));
    const link = pickText(it?.link);
    const desc = stripHtml(pickText(it?.description ?? it?.["content:encoded"]));
    const date = parseDate(pickText(it?.pubDate) || pickText(it?.["dc:date"]));
    if (!title || !link) continue;
    items.push({
      id: link,
      title,
      link,
      source: sourceName,
      publishedAt: date,
      summary: desc.slice(0, 240),
    });
  }

  // Atom: feed > entry[]
  const atomEntries = toArray(doc?.feed?.entry);
  for (const e of atomEntries) {
    const title = stripHtml(pickText(e?.title));
    // Atom link can be an array of {@_href, @_rel}
    let link = "";
    const links = toArray(e?.link);
    if (links.length) {
      const alt =
        links.find((l: any) => l?.["@_rel"] === "alternate") ?? links[0];
      link = alt?.["@_href"] ?? pickText(alt);
    }
    const desc = stripHtml(pickText(e?.summary ?? e?.content));
    const date = parseDate(pickText(e?.updated) || pickText(e?.published));
    if (!title || !link) continue;
    items.push({
      id: link,
      title,
      link,
      source: sourceName,
      publishedAt: date,
      summary: desc.slice(0, 240),
    });
  }

  return items;
}

async function fetchFeed(source: NewsSource): Promise<NewsItem[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        // A generic UA; many feeds reject requests without one.
        "User-Agent": "NovaSuiteNewsBot/1.0 (+https://example.com)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
      },
      // Cache at the Next.js data layer for 15 minutes.
      next: { revalidate: 900 },
    });
    clearTimeout(timeout);
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml, source.name);
  } catch {
    return [];
  }
}

/** A small fallback so the page never looks empty if every feed is blocked. */
const fallbackItems: NewsItem[] = [
  {
    id: "fallback-1",
    title: "Live AI news will appear here once this is deployed",
    link: "https://example.com",
    source: "Nova Suite",
    publishedAt: new Date().toISOString(),
    summary:
      "This page aggregates public AI news RSS feeds at runtime. In a restricted network (like a sandbox) outbound feeds may be blocked, so you're seeing placeholder content. Once hosted (e.g. on Vercel), real headlines load automatically.",
  },
];

/** Aggregate all sources: fetch in parallel, dedupe, sort newest-first. */
export async function getAggregatedNews(): Promise<{
  items: NewsItem[];
  sources: string[];
  fetchedAt: string;
  usedFallback: boolean;
}> {
  const results = await Promise.all(newsSources.map(fetchFeed));
  const all = results.flat();

  // Dedupe by link.
  const seen = new Set<string>();
  const deduped: NewsItem[] = [];
  for (const item of all) {
    const key = item.link.trim();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  deduped.sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tb - ta;
  });

  const usedFallback = deduped.length === 0;
  const items = usedFallback ? fallbackItems : deduped.slice(0, 60);

  return {
    items,
    sources: Array.from(new Set(items.map((i) => i.source))),
    fetchedAt: new Date().toISOString(),
    usedFallback,
  };
}
