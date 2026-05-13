import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";
import { isCorporateEmail } from "@/lib/data/phenol";

type ClerkEvent =
  | { type: "user.created" | "user.updated"; data: ClerkUserData }
  | { type: "user.deleted"; data: { id: string } };

type ClerkUserData = {
  id: string;
  email_addresses: { id: string; email_address: string }[];
  primary_email_address_id: string;
  first_name: string | null;
  last_name: string | null;
  public_metadata?: Record<string, unknown>;
};

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const hdrs = headers();
  const svixId = hdrs.get("svix-id");
  const svixTs = hdrs.get("svix-timestamp");
  const svixSig = hdrs.get("svix-signature");

  if (!svixId || !svixTs || !svixSig) {
    return NextResponse.json({ error: "Missing Svix headers" }, { status: 400 });
  }

  const body = await req.text();
  const wh = new Webhook(secret);

  let evt: ClerkEvent;
  try {
    evt = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTs,
      "svix-signature": svixSig,
    }) as ClerkEvent;
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const user = evt.data;
    const primary = user.email_addresses.find(
      (e) => e.id === user.primary_email_address_id,
    );
    if (!primary) return NextResponse.json({ ok: true });

    const email = primary.email_address.toLowerCase();
    if (!isCorporateEmail(email)) {
      // Free email — reject by not creating a row
      return NextResponse.json({ ok: true, skipped: "free-domain" });
    }

    const domain = email.split("@")[1];
    const fullName =
      `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || null;

    const md = user.public_metadata ?? {};
    await prisma.user.upsert({
      where: { clerkId: user.id },
      update: {
        email,
        emailDomain: domain,
        fullName,
        companyName: (md.companyName as string) ?? undefined,
        jobTitle: (md.jobTitle as string) ?? undefined,
        country: (md.country as string) ?? undefined,
      },
      create: {
        clerkId: user.id,
        email,
        emailDomain: domain,
        fullName,
        companyName: (md.companyName as string) ?? null,
        jobTitle: (md.jobTitle as string) ?? null,
        country: (md.country as string) ?? null,
      },
    });
  } else if (evt.type === "user.deleted") {
    await prisma.user.deleteMany({ where: { clerkId: evt.data.id } });
  }

  return NextResponse.json({ ok: true });
}
