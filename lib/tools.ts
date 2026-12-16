export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: "Documents" | "Images" | "AI" | "Business" | "Utilities" | "Bots";
  audience: "Public" | "Org" | "Both";
  icon: string;
  href: string;
  status: "Live" | "Beta" | "Soon";
};

export const tools: Tool[] = [
  // ---- Live (fully working, in-browser, free) ----
  {
    slug: "comma",
    name: "Comma Separator",
    description: "Turn lists into comma-separated text (or back). Clean, dedupe, sort, wrap in quotes.",
    category: "Utilities",
    audience: "Public",
    icon: "🔤",
    href: "/tools/comma",
    status: "Live",
  },
  {
    slug: "image",
    name: "Image Editor",
    description: "Resize, convert (JPG/PNG/WebP) and compress images — right in your browser.",
    category: "Images",
    audience: "Both",
    icon: "🖼️",
    href: "/tools/image",
    status: "Live",
  },
  {
    slug: "pdf-merge",
    name: "PDF Merge",
    description: "Combine multiple PDFs into one, in any order. Nothing leaves your device.",
    category: "Documents",
    audience: "Both",
    icon: "📄",
    href: "/tools/pdf-merge",
    status: "Live",
  },

  // ---- Coming next ----
  {
    slug: "invoice",
    name: "Invoice Maker",
    description: "Create clean, branded invoices and download them as PDF.",
    category: "Business",
    audience: "Both",
    icon: "🧾",
    href: "/tools/invoice",
    status: "Live",
  },
  {
    slug: "writer",
    name: "AI Writer",
    description: "Draft emails, posts and docs with an on-brand AI assistant.",
    category: "AI",
    audience: "Both",
    icon: "✍️",
    href: "/tools/writer",
    status: "Beta",
  },
  {
    slug: "transcribe",
    name: "Transcriber",
    description: "Turn audio or video into text — upload a file or record from your mic.",
    category: "AI",
    audience: "Both",
    icon: "🎧",
    href: "/tools/transcribe",
    status: "Beta",
  },
  {
    slug: "pdf-compress",
    name: "PDF Compress",
    description: "Shrink large PDFs for email and upload limits.",
    category: "Documents",
    audience: "Both",
    icon: "🗜️",
    href: "/tools/pdf-compress",
    status: "Live",
  },
  {
    slug: "excel-dashboard",
    name: "Excel Dashboard",
    description: "Upload a spreadsheet and turn it into charts and a shareable dashboard.",
    category: "Business",
    audience: "Org",
    icon: "📊",
    href: "/tools/excel-dashboard",
    status: "Live",
  },
  {
    slug: "ppt",
    name: "PPT Creator",
    description: "Generate slide decks from an outline or prompt.",
    category: "Business",
    audience: "Both",
    icon: "📑",
    href: "/tools/ppt",
    status: "Live",
  },
  {
    slug: "image-gen",
    name: "Image Generator",
    description: "Create original images from a text prompt.",
    category: "Images",
    audience: "Both",
    icon: "🎨",
    href: "/tools/image-gen",
    status: "Soon",
  },
  {
    slug: "agent",
    name: "Nova Agent",
    description: "A self-hosted AI agent you install on your machine — it does real tasks with files, shell and the web.",
    category: "Bots",
    audience: "Both",
    icon: "🤖",
    href: "/tools/agent",
    status: "Live",
  },
  {
    slug: "chatbot",
    name: "Chatbot Deployment",
    description: "Deploy an AI chat assistant trained on your docs to your site.",
    category: "Bots",
    audience: "Org",
    icon: "💬",
    href: "/tools/chatbot",
    status: "Soon",
  },
  {
    slug: "voicebot",
    name: "Voice Bot Deployment",
    description: "Launch an AI voice agent for customer service calls.",
    category: "Bots",
    audience: "Org",
    icon: "🎙️",
    href: "/tools/voicebot",
    status: "Soon",
  },
];
