import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Wordmark } from "@/components/logo";
import { Button } from "@/components/ui/button";

export function MarketingNav() {
  return (
    <nav className="flex items-center justify-between px-8 lg:px-12 py-6 border-b border-paper-3">
      <Link href="/" className="hover:opacity-80 transition-opacity">
        <Wordmark />
      </Link>
      <div className="hidden md:flex items-center gap-9 text-[13px] font-medium text-ink-2">
        <a href="#vision" className="hover:text-ink transition-colors">Vision</a>
        <a href="#how" className="hover:text-ink transition-colors">How it works</a>
        <a href="#pricing" className="hover:text-ink transition-colors">Pricing</a>
        <a href="#who" className="hover:text-ink transition-colors">Who we are</a>
      </div>
      <div className="flex items-center gap-3">
        <SignedOut>
          <Link
            href="/sign-in"
            className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors"
          >
            Sign in
          </Link>
          <Button size="sm" asChild>
            <Link href="/sign-up">Start assessment →</Link>
          </Button>
        </SignedOut>
        <SignedIn>
          <Link
            href="/dashboard"
            className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors"
          >
            Dashboard
          </Link>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </div>
    </nav>
  );
}
