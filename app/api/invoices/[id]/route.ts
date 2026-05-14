import { NextRequest, NextResponse } from "next/server";
import { createElement } from "react";
import { renderToStream } from "@react-pdf/renderer";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InvoicePDFDocument } from "@/lib/pdf/invoice-document";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await requireUserFast();

  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!invoice || invoice.status !== "PAID") {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const el = createElement(InvoicePDFDocument as any, {
    invoiceNo:         invoice.invoiceNo,
    invoiceDate:       (invoice.paidAt ?? invoice.createdAt).toISOString(),
    customerName:      user.fullName    ?? "—",
    customerEmail:     user.email,
    customerCompany:   user.companyName ?? "—",
    customerCountry:   user.country     ?? "—",
    basePaise:         invoice.basePaise,
    gstPaise:          invoice.gstPaise,
    totalPaise:        invoice.totalPaise,
    razorpayPaymentId:      invoice.razorpayPaymentId ?? "—",
    provider:               invoice.provider as "RAZORPAY" | "STRIPE",
    stripePaymentIntentId:  invoice.stripePaymentIntentId,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stream = await renderToStream(el as any);

  const nodeReadable = stream as unknown as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    nodeReadable.on("data", (chunk: Buffer) => chunks.push(chunk));
    nodeReadable.on("end", resolve);
    nodeReadable.on("error", reject);
  });
  const buffer = Buffer.concat(chunks);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="TrustGrowth-Invoice-${invoice.invoiceNo}.pdf"`,
      "Content-Length":      String(buffer.length),
    },
  });
}
