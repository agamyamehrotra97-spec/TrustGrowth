// Stripe webhook — activates subscription on checkout.session.completed.
// Configure in Stripe dashboard → Developers → Webhooks.
// Events to subscribe: checkout.session.completed, checkout.session.expired

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const sig = req.headers.get("stripe-signature") ?? "";

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const invoice = await prisma.invoice.findUnique({
      where: { stripeSessionId: session.id },
      select: { id: true, userId: true, status: true },
    });

    if (!invoice || invoice.status === "PAID") {
      return NextResponse.json({ ok: true });
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

    await prisma.$transaction([
      prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          stripePaymentIntentId: paymentIntentId,
          status: "PAID",
          paidAt: now,
        },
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

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    await prisma.invoice.updateMany({
      where: { stripeSessionId: session.id, status: "PENDING" },
      data:  { status: "FAILED" },
    });
  }

  return NextResponse.json({ ok: true });
}
