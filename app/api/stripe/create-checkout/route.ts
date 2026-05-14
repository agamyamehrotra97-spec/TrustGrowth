import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// $250 USD/month — international path
const AMOUNT_CENTS = 25_000; // $250.00

export async function POST() {
  const user = await requireUserFast();

  if (user.subscriptionStatus === "ACTIVE") {
    return NextResponse.json({ error: "Already subscribed" }, { status: 409 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const year = new Date().getFullYear();
  const count = await prisma.invoice.count();
  const invoiceNo = `TG-${year}-${String(count + 1).padStart(4, "0")}`;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "TrustGrowth Standard — Monthly",
            description: "Unlimited projects, document upload, pre-call intelligence brief, PDF reports.",
          },
          unit_amount: AMOUNT_CENTS,
        },
        quantity: 1,
      },
    ],
    customer_email: user.email,
    metadata: {
      userId: user.id,
      invoiceNo,
    },
    success_url: `${appUrl}/subscribe/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:  `${appUrl}/dashboard`,
  });

  // Pre-create the invoice row in PENDING state
  await prisma.invoice.create({
    data: {
      userId:         user.id,
      invoiceNo,
      basePaise:      AMOUNT_CENTS,  // storing cents in basePaise field for Stripe
      gstPaise:       0,             // no GST for USD invoices
      totalPaise:     AMOUNT_CENTS,
      provider:       "STRIPE",
      stripeSessionId: session.id,
      status:         "PENDING",
    },
  });

  return NextResponse.json({ url: session.url });
}
