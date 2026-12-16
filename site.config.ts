/**
 * Central site configuration for DeepSense — every AI model, one chat.
 */
export const siteConfig = {
  name: "DeepSense",
  shortName: "DeepSense",
  tagline: "Every AI model, one chat.",
  description:
    "DeepSense lets you chat with the best AI models — GPT, Claude, DeepSeek, Gemini, Qwen, Llama — in one place. Switch models anytime, let it auto-pick, build your own bots, and get real work done: analysis, images, and more.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  nav: [
    { label: "Chat", href: "/workspace" },
    { label: "Models", href: "/#skills" },
    { label: "Pricing", href: "/#pricing" },
    { label: "AI News", href: "/news" },
  ],

  cta: {
    primary: { label: "Start chatting", href: "/workspace" },
    secondary: { label: "Talk to sales", href: "mailto:hello@example.com" },
  },

  pricing: [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "For everyone. Chat with fast open models and build bots.",
      features: [
        "Fast open models (Llama, Qwen…)",
        "Auto model routing",
        "Create custom bots",
        "Saved conversations",
      ],
      cta: "Start chatting",
      href: "/workspace",
      highlighted: false,
    },
    {
      name: "Pro",
      price: "$20",
      period: "per month",
      description: "For power users who want the best models and more.",
      features: [
        "Everything in Free",
        "Premium models (GPT, Claude, DeepSeek…)",
        "Data analysis & forecasting",
        "Image generation",
        "Priority speed",
      ],
      cta: "Go Pro",
      href: "/workspace",
      highlighted: true,
    },
    {
      name: "Team",
      price: "Custom",
      period: "billed annually",
      description: "For teams and organizations that need DeepSense at scale.",
      features: [
        "Everything in Pro",
        "Shared team bots",
        "SSO / SAML & admin controls",
        "Private model routing",
        "99.9% uptime SLA",
      ],
      cta: "Contact sales",
      href: "mailto:sales@example.com",
      highlighted: false,
    },
  ],

  social: {
    twitter: "https://twitter.com/",
    github: "https://github.com/",
    linkedin: "https://linkedin.com/",
  },
} as const;

export type SiteConfig = typeof siteConfig;
