import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <header className="bg-ink text-paper px-8 lg:px-12 py-4 flex items-center justify-between border-b-2 border-accent">
        <Link href="/admin" className="flex items-center gap-4 group">
          <span className="font-serif text-[20px] font-medium tracking-tight">
            TrustGrowth
          </span>
          <span className="font-mono text-[10.5px] text-accent tracking-widest2 uppercase">
            · Operator console
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <span className="font-mono text-[10px] text-paper-3 tracking-widest2 uppercase">
            Internal only · Not for users
          </span>
          <Link
            href="/dashboard"
            className="font-mono text-[10.5px] text-paper-2 hover:text-accent tracking-widest2 uppercase transition-colors"
          >
            ↩ User view
          </Link>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
