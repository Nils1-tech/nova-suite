import Link from "next/link";
import { siteConfig } from "@/site.config";
import { Hexagon } from "lucide-react";

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.49 3.2-1.18 3.2-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/50">
      <div className="container-page flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-brand-500 to-cyan-400 text-white">
            <Hexagon className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </div>
        <nav className="flex items-center gap-5 text-sm text-slate-400">
          <Link href="/workspace" className="transition-colors hover:text-white">Workspace</Link>
          <Link href="/news" className="transition-colors hover:text-white">AI News</Link>
          <Link href="/#pricing" className="transition-colors hover:text-white">Pricing</Link>
          <a href={siteConfig.social.github} className="inline-flex items-center gap-1 transition-colors hover:text-white">
            <GithubMark className="h-4 w-4" /> GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
