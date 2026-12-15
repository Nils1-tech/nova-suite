/**
 * Public RSS/Atom feeds for AI news.
 * All of these are freely available public feeds. Add or remove as you like.
 * The aggregator fetches them in parallel, skips any that fail, dedupes and
 * sorts by date — so one slow or broken feed never breaks the page.
 */
export type NewsSource = {
  name: string;
  url: string;
};

export const newsSources: NewsSource[] = [
  {
    name: "Google News — AI",
    // Broad, high-volume aggregate query (last 7 days). Reliable baseline source.
    url: "https://news.google.com/rss/search?q=artificial+intelligence+OR+%22AI%22+when:7d&hl=en-US&gl=US&ceid=US:en",
  },
  {
    name: "MIT Technology Review",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed",
  },
  {
    name: "VentureBeat AI",
    url: "https://venturebeat.com/category/ai/feed/",
  },
  {
    name: "The Verge — AI",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
  {
    name: "Ars Technica — AI",
    url: "https://arstechnica.com/ai/feed/",
  },
  {
    name: "Hugging Face Blog",
    url: "https://huggingface.co/blog/feed.xml",
  },
  {
    name: "OpenAI",
    url: "https://openai.com/news/rss.xml",
  },
];
