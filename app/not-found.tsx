import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="px-8 lg:px-12 py-6 border-b border-paper-3">
        <Link href="/">
          <Wordmark />
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center px-8 py-20">
        <div className="max-w-[560px] text-center">
          <Eyebrow accent className="mb-4">
            404 · Not found
          </Eyebrow>
          <h1 className="font-serif text-[56px] font-medium tracking-[-0.03em] leading-tight mb-4">
            This page doesn&apos;t exist.
          </h1>
          <p className="text-[16px] text-ink-2 mb-8">
            The project may have been deleted, or you may have followed a stale
            link.
          </p>
          <Button asChild>
            <Link href="/dashboard">← Back to dashboard</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
