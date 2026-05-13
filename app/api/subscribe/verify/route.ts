import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await requireUserFast();

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    await req.json() as {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    };

  // Verify HMAC signature
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  // Activate subscription + mark invoice paid in a transaction
  await prisma.$transaction([
    prisma.invoice.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: {
        razorpayPaymentId: razorpay_payment_id,
        status: "PAID",
        paidAt: now,
      },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        subscriptionStatus: "ACTIVE",
        subscriptionTier:   "standard",
      },
    }),
    prisma.subscription.upsert({
      where:  { userId: user.id },
      create: {
        userId:           user.id,
        status:           "ACTIVE",
        tier:             "standard",
        startedAt:        now,
        currentPeriodEnd: periodEnd,
      },
      update: {
        status:           "ACTIVE",
        tier:             "standard",
        startedAt:        now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
      },
    }),
  ]);

  // Return the invoice ID so the client can offer a download link
  const invoice = await prisma.invoice.findUnique({
    where: { razorpayOrderId: razorpay_order_id },
    select: { id: true, invoiceNo: true },
  });

  return NextResponse.json({ ok: true, invoiceId: invoice?.id, invoiceNo: invoice?.invoiceNo });
}
