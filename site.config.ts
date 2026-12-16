/**
 * Central site configuration for Nova — your AI coworker.
 */
export const siteConfig = {
  name: "Nova",
  shortName: "Nova",
  tagline: "Your AI coworker. Assign the task — it does the work.",
  description:
    "Nova is an AI coworker that reads your email and drafts replies, analyzes your data and forecasts outcomes, creates images, connects to your tools over MCP — powered by the model you choose: Claude, Groq, or OpenAI.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  nav: [
    { label: "Workspace", href: "/workspace" },
    { label: "Skills", href: "/#skills" },
    { label: "Pricing", href: "/#pricing" },
    { label: "AI News", href: "/news" },
  ],

  cta: {
    primary: { label: "Open workspace", href: "/workspace" },
    secondary: { label: "Talk to sales", href: "mailto:hello@example.com" },
  },

  pricing: [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "For individuals. Bring a free Groq key and go.",
      features: [
        "Task coworker chat",
        "Data analysis & forecasting",
        "Bring your own model key",
        "1 workspace",
      ],
      cta: "Open workspace",
      href: "/workspace",
      highlighted: false,
    },
    {
      name: "Pro",
      price: "$29",
      period: "per user / month",
      description: "For professionals who want Nova on their email, data and tools.",
      features: [
        "Everything in Free",
        "Email assistant (Gmail)",
        "Image generation",
        "MCP tool connections",
        "Priority support",
      ],
      cta: "Start 14-day trial",
      href: "/workspace",
      highlighted: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "billed annually",
      description: "For teams that need Nova across the org, securely.",
      features: [
        "Everything in Pro",
        "SSO / SAML & SCIM",
        "Audit logs & data residency",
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
