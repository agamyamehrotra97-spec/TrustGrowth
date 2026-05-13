// Razorpay webhook — backup path in case the client verify call is missed.
// Razorpay sends payment.captured, payment.failed, etc.

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest("hex");

  if (expected !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const event = JSON.parse(rawBody) as { event: string; payload: any };

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id as string;
    const paymentId = payment.id as string;

    const invoice = await prisma.invoice.findUnique({
      where: { razorpayOrderId: orderId },
      select: { id: true, userId: true, status: true },
    });

    if (!invoice || invoice.status === "PAID") {
      return NextResponse.json({ ok: true }); // already handled
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    await prisma.$transaction([
      prisma.invoice.update({
        where: { id: invoice.id },
        data: { razorpayPaymentId: paymentId, status: "PAID", paidAt: now },
      }),
      prisma.user.update({
        where: { id: invoice.userId },
        data: { subscriptionStatus: "ACTIVE", subscriptionTier: "standard" },
      }),
      prisma.subscription.upsert({
        where:  { userId: invoice.userId },
        create: { userId: invoice.userId, status: "ACTIVE", tier: "standard", startedAt: now, currentPeriodEnd: periodEnd },
        update: { status: "ACTIVE", tier: "standard", startedAt: now, currentPeriodEnd: periodEnd, cancelAtPeriodEnd: false },
      }),
    ]);
  }

  if (event.event === "payment.failed") {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id as string;
    await prisma.invoice.updateMany({
      where: { razorpayOrderId: orderId, status: "PENDING" },
      data:  { status: "FAILED" },
    });
  }

  return NextResponse.json({ ok: true });
}
