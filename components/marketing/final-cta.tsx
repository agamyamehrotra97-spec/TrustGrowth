import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="bg-paper-2 border-t border-paper-3 px-8 lg:px-12 py-24">
      <div className="max-w-[1100px] mx-auto text-center">
        <h2 className="font-serif text-[48px] lg:text-[64px] leading-[1.02] tracking-[-0.03em] font-medium mb-6 text-balance">
          See where your project stands.
        </h2>
        <p className="text-[17px] text-ink-2 max-w-[600px] mx-auto mb-10">
          Free for your first project. Corporate email required. Your data is
          encrypted, private, and deletable at any time.
        </p>
        <Button size="lg" asChild>
          <Link href="/sign-up">Start your assessment →</Link>
        </Button>
      </div>
    </section>
  );
}
