export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: "AI" | "Productivity" | "Data" | "Marketing";
  audience: "Public" | "Org" | "Both";
  icon: string; // emoji for a dependency-free icon; swap for an SVG set later
  href: string;
  status: "Live" | "Beta" | "Soon";
};

export const tools: Tool[] = [
  {
    slug: "ai-writer",
    name: "AI Writer",
    description: "Draft posts, emails and docs with an on-brand AI assistant.",
    category: "AI",
    audience: "Both",
    icon: "✍️",
    href: "/dashboard?tool=ai-writer",
    status: "Live",
  },
  {
    slug: "summarizer",
    name: "Summarizer",
    description: "Turn long articles, PDFs and transcripts into clean summaries.",
    category: "AI",
    audience: "Public",
    icon: "📝",
    href: "/dashboard?tool=summarizer",
    status: "Live",
  },
  {
    slug: "dashboards",
    name: "Dashboards",
    description: "Build shareable dashboards from your team's data sources.",
    category: "Data",
    audience: "Org",
    icon: "📊",
    href: "/dashboard?tool=dashboards",
    status: "Beta",
  },
  {
    slug: "projects",
    name: "Projects",
    description: "Track work, assign tasks and keep your team aligned.",
    category: "Productivity",
    audience: "Org",
    icon: "✅",
    href: "/dashboard?tool=projects",
    status: "Live",
  },
  {
    slug: "forms",
    name: "Forms",
    description: "Collect responses from the public with no-code forms.",
    category: "Productivity",
    audience: "Both",
    icon: "🧾",
    href: "/dashboard?tool=forms",
    status: "Live",
  },
  {
    slug: "image-studio",
    name: "Image Studio",
    description: "Generate and edit images for campaigns and products.",
    category: "AI",
    audience: "Both",
    icon: "🎨",
    href: "/dashboard?tool=image-studio",
    status: "Beta",
  },
  {
    slug: "campaigns",
    name: "Campaigns",
    description: "Plan, schedule and measure marketing across channels.",
    category: "Marketing",
    audience: "Org",
    icon: "📣",
    href: "/dashboard?tool=campaigns",
    status: "Soon",
  },
  {
    slug: "analytics",
    name: "Analytics",
    description: "Understand usage and growth with privacy-first analytics.",
    category: "Data",
    audience: "Org",
    icon: "📈",
    href: "/dashboard?tool=analytics",
    status: "Soon",
  },
];
