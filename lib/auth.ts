import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { isCorporateEmail } from "./data/phenol";

/**
 * Get the currently authenticated user and ensure a matching row exists in
 * our Postgres DB.
 *
 * Wrapped in React's `cache()` so multiple calls within the same server-render
 * dedupe to one Clerk fetch + one DB query. Without this, every page incurs
 * a double round-trip (page + AppShell both call this).
 *
 * The DB upsert is now read-first: we only WRITE if the user does not exist or
 * if fields drifted. Most requests do a single SELECT and nothing else.
 */
export const getCurrentUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const primaryEmail = clerkUser.emailAddresses.find(
    (e) => e.id === clerkUser.primaryEmailAddressId,
  )?.emailAddress;

  if (!primaryEmail) return null;

  if (!isCorporateEmail(primaryEmail)) {
    return { blocked: true as const, email: primaryEmail };
  }

  const domain = primaryEmail.split("@")[1].toLowerCase();
  const fullName =
    `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() || null;

  // Fast path: read existing row and only write if values changed
  let dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });

  if (!dbUser) {
    // User re-signed up with the same email (new Clerk ID, existing email row)
    const existingByEmail = await prisma.user.findUnique({ where: { email: primaryEmail } });
    if (existingByEmail) {
      dbUser = await prisma.user.update({
        where: { email: primaryEmail },
        data: { clerkId: userId, emailDomain: domain, fullName },
      });
    } else {
      dbUser = await prisma.user.create({
        data: {
          clerkId: userId,
          email: primaryEmail,
          emailDomain: domain,
          fullName,
          companyName: (clerkUser.publicMetadata?.companyName as string) ?? null,
          jobTitle: (clerkUser.publicMetadata?.jobTitle as string) ?? null,
          country: (clerkUser.publicMetadata?.country as string) ?? null,
        },
      });
    }
  } else if (
    dbUser.email !== primaryEmail ||
    dbUser.emailDomain !== domain ||
    dbUser.fullName !== fullName
  ) {
    dbUser = await prisma.user.update({
      where: { clerkId: userId },
      data: {
        email: primaryEmail,
        emailDomain: domain,
        fullName,
      },
    });
  }

  return { blocked: false as const, user: dbUser, clerkUser };
});

export async function requireUser() {
  const result = await getCurrentUser();
  if (!result) redirect("/sign-in");
  if (result.blocked) redirect("/sign-up?error=corporate-email-required");
  return result.user;
}

/**
 * Fast path for server actions: skips the Clerk `currentUser()` HTTP fetch
 * (which can take 200–800ms) and looks up our DB row directly from the JWT-
 * verified userId. Use this in any server action that does NOT need clerkUser
 * metadata — most don't, they just need to confirm ownership of a record.
 */
/**
 * Cached DB user lookup by Clerk ID. Multiple call sites in the same request
 * (page + AppShell + server actions) share a single round-trip.
 */
export const getDbUser = cache(async (clerkId: string) => {
  return prisma.user.findUnique({ where: { clerkId } });
});

export const requireUserFast = cache(async () => {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const dbUser = await getDbUser(userId);
  if (!dbUser) redirect("/sign-in");
  return dbUser;
});

/**
 * Check if onboarding is complete (company name + job title set).
 */
export function isOnboarded(user: { companyName: string | null; jobTitle: string | null }) {
  return Boolean(user.companyName && user.jobTitle);
}
