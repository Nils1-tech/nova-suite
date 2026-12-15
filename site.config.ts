/**
 * Central site configuration.
 * Change your brand name, tagline, nav and pricing here and it updates everywhere.
 */
export const siteConfig = {
  name: "Nova Suite",
  shortName: "Nova",
  tagline: "One platform. Every tool your team and your audience needs.",
  description:
    "Nova Suite is a collection of SaaS tools for organizations and the public — plus a live feed of the latest AI news, all in one place.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  nav: [
    { label: "Tools", href: "/#tools" },
    { label: "AI News", href: "/news" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Dashboard", href: "/dashboard" },
  ],

  cta: {
    primary: { label: "Get started free", href: "/dashboard" },
    secondary: { label: "Talk to sales", href: "mailto:hello@example.com" },
  },

  pricing: [
    {
      name: "Public",
      price: "$0",
      period: "forever",
      description: "For individuals and the public. No card required.",
      features: [
        "Access to all public tools",
        "Live AI news feed",
        "Community support",
        "1 workspace",
      ],
      cta: "Start for free",
      href: "/dashboard",
      highlighted: false,
    },
    {
      name: "Team",
      price: "$29",
      period: "per user / month",
      description: "For growing organizations that need collaboration.",
      features: [
        "Everything in Public",
        "Unlimited workspaces",
        "Role-based access control",
        "Shared dashboards & history",
        "Priority support",
      ],
      cta: "Start 14-day trial",
      href: "/dashboard",
      highlighted: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "billed annually",
      description: "For large orgs with security & compliance needs.",
      features: [
        "Everything in Team",
        "SSO / SAML & SCIM",
        "Audit logs & data residency",
        "Dedicated success manager",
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
