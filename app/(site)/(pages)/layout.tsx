import Link from "next/link";
import EscapeHome from "@/components/site/EscapeHome";
import Navbar from "@/components/site/Navbar";
import SocialLinks from "@/components/site/SocialLinks";
import ThemeToggle from "@/components/site/ThemeToggle";
import { HomeIcon } from "@/components/site/icons";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-page px-4 py-2 text-sm text-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div aria-hidden="true" className="veil fixed inset-0 z-1" />
      <EscapeHome />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-8 sm:pb-10 lg:px-12">
        <header className="flex w-full flex-nowrap items-center justify-between gap-2 sm:gap-6">
          <Link href="/" aria-label="Back to home" title="Back to home" className="bubble round-btn">
            <HomeIcon />
          </Link>
          <div className="flex min-w-0 flex-1 justify-center sm:justify-end">
            <Navbar />
          </div>
          <ThemeToggle />
        </header>

        <main id="main" className="my-10 flex-1 sm:my-14">
          {children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs light:border-[#2d4a34]/15">
          <span className="ink-soft">Eseoghene Otuaga — Developer · Foodie · Chess Player</span>
          <SocialLinks />
        </footer>
      </div>
    </>
  );
}
