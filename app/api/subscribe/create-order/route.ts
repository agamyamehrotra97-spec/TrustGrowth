import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ₹16,600 base + 18% IGST = ₹19,588 total
const BASE_PAISE  = 1_660_000;
const GST_PAISE   =   298_800;
const TOTAL_PAISE = 1_958_800;

export async function POST() {
  const user = await requireUserFast();

  // Already active — don't create duplicate orders
  if (user.subscriptionStatus === "ACTIVE") {
    return NextResponse.json({ error: "Already subscribed" }, { status: 409 });
  }

  const rzp = new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  // Sequential invoice number for this order
  const year    = new Date().getFullYear();
  const count   = await prisma.invoice.count();
  const invoiceNo = `TG-${year}-${String(count + 1).padStart(4, "0")}`;

  const order = await rzp.orders.create({
    amount:   TOTAL_PAISE,
    currency: "INR",
    receipt:  invoiceNo,
    notes: {
      userId:    user.id,
      invoiceNo,
      company:   user.companyName ?? "",
      email:     user.email,
    },
  });

  // Pre-create the invoice row in PENDING state
  await prisma.invoice.create({
    data: {
      userId:          user.id,
      invoiceNo,
      basePaise:       BASE_PAISE,
      gstPaise:        GST_PAISE,
      totalPaise:      TOTAL_PAISE,
      razorpayOrderId: order.id,
      status:          "PENDING",
    },
  });

  return NextResponse.json({
    orderId:  order.id,
    amount:   TOTAL_PAISE,
    currency: "INR",
    keyId:    process.env.RAZORPAY_KEY_ID,
    prefill: {
      name:  user.fullName  ?? "",
      email: user.email,
    },
    invoiceNo,
  });
}
