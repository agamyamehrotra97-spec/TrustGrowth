import Link from "next/link";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { Eyebrow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { InvoiceDownloadButton } from "@/components/invoice-download-button";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { invoiceId?: string; session_id?: string };
}) {
  await requireUserFast();

  let invoiceId = searchParams.invoiceId;

  // Stripe redirects here with ?session_id=cs_... — resolve to invoice row
  if (!invoiceId && searchParams.session_id) {
    const invoice = await prisma.invoice.findUnique({
      where: { stripeSessionId: searchParams.session_id },
      select: { id: true },
    });
    if (invoice) invoiceId = invoice.id;
  }

  // Determine if this was a Stripe USD payment (for copy change)
  let isStripe = false;
  if (invoiceId) {
    const inv = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: { provider: true },
    });
    isStripe = inv?.provider === "STRIPE";
  }

  return (
    <AppShell>
      <div className="px-8 lg:px-12 py-16 max-w-[680px] mx-auto text-center">
        <div className="inline-block font-mono text-[11px] bg-signal-green text-white rounded-full px-4 py-1.5 tracking-widest uppercase mb-8">
          ✓ Payment successful
        </div>

        <Eyebrow accent className="mb-4">
          Welcome to TrustGrowth Standard
        </Eyebrow>

        <h1 className="text-[40px] lg:text-[48px] leading-none tracking-[-0.02em] font-bold mb-6">
          You&rsquo;re subscribed.
        </h1>

        <p className="text-[15px] text-ink-2 leading-[1.65] mb-10 max-w-[480px] mx-auto">
          Your Standard subscription is now active. You can start unlimited projects,
          upload documents, and regenerate reports.{" "}
          {isStripe
            ? "Your receipt is available below."
            : "Your GST invoice is ready below."}
        </p>

        <div className="bg-paper-2 rounded-xl border border-paper-3 p-8 mb-8 text-left">
          <Eyebrow className="mb-4">What&rsquo;s included</Eyebrow>
          <ul className="space-y-2 text-[14px] text-ink-2 leading-[1.6]">
            {[
              "Unlimited projects and reports",
              "Document upload and AACE panel maturation",
              "Pre-call intelligence brief for every project",
              "PDF download with watermark",
              "Priority advisory access to Harshit Kapoor",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-signal-green font-mono">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 items-center">
          {invoiceId && <InvoiceDownloadButton invoiceId={invoiceId} />}
          <Button asChild>
            <Link href="/dashboard">Go to dashboard →</Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
