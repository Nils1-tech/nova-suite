import Link from "next/link";
import { siteConfig } from "@/site.config";

export function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="container-page flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
        <nav className="flex items-center gap-5 text-sm text-slate-500">
          <Link href="/news" className="hover:text-slate-900">
            AI News
          </Link>
          <Link href="/dashboard" className="hover:text-slate-900">
            Dashboard
          </Link>
          <Link href="/#pricing" className="hover:text-slate-900">
            Pricing
          </Link>
          <a href={siteConfig.social.github} className="hover:text-slate-900">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
