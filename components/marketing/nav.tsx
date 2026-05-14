import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Wordmark } from "@/components/logo";

export function MarketingNav() {
  return (
    <nav className="flex items-center justify-between px-8 lg:px-16 py-5 border-b border-paper-3 bg-paper">
      <Link href="/" className="hover:opacity-80 transition-opacity">
        <Wordmark />
      </Link>

      <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-ink-3">
        <a href="#platform" className="hover:text-ink transition-colors">Platform</a>
        <a href="#workflow" className="hover:text-ink transition-colors">Workflow</a>
        <a href="#reports" className="hover:text-ink transition-colors">Reports</a>
        <a href="#methodology" className="hover:text-ink transition-colors">Methodology</a>
      </div>

      <div className="flex items-center gap-3">
        <SignedOut>
          <Link
            href="/sign-in"
            className="text-[13px] font-medium text-ink-3 hover:text-ink transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="h-9 px-4 bg-accent text-white text-[13px] font-semibold rounded-md inline-flex items-center hover:bg-accent-dim transition-colors"
          >
            Request access
          </Link>
        </SignedOut>
        <SignedIn>
          <Link
            href="/dashboard"
            className="text-[13px] font-medium text-ink-3 hover:text-ink transition-colors"
          >
            Dashboard
          </Link>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </div>
    </nav>
  );
}
