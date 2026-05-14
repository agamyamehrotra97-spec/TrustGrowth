import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Wordmark } from "@/components/logo";

export async function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-paper-2">
      <header className="px-8 lg:px-12 py-4 border-b border-paper-3 flex items-center justify-between bg-paper">
        <Link href="/dashboard" className="hover:opacity-80 transition">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-5">
          <Link
            href="/dashboard"
            className="text-[13px] font-medium text-ink-3 hover:text-ink transition-colors"
          >
            My projects
          </Link>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
