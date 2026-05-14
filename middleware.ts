import { clerkMiddleware, createRouteMatcher, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/project(.*)",
  "/api/projects(.*)",
]);

// Common free / personal email providers — add more as needed
const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com",
  "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "yahoo.fr",
  "hotmail.com", "hotmail.co.uk", "hotmail.fr",
  "outlook.com", "live.com", "msn.com",
  "icloud.com", "me.com", "mac.com",
  "aol.com", "protonmail.com", "proton.me",
  "zoho.com", "yandex.com", "yandex.ru",
  "mail.com", "gmx.com", "gmx.net",
  "rediffmail.com", "inbox.com",
]);

// Cookie that caches a successful corporate-email verification for 24 h
const CORP_COOKIE = "_corp_verified";

export default clerkMiddleware(async (auth, req) => {
  if (!isProtectedRoute(req)) return;

  // Enforce authentication (redirects to sign-in if unauthenticated)
  await auth.protect();

  const { userId } = await auth();
  if (!userId) return;

  // Skip the API call if we already verified this user recently
  const alreadyVerified = req.cookies.get(CORP_COOKIE)?.value === userId;
  if (alreadyVerified) return;

  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const primary = user.emailAddresses.find(
      (e) => e.id === user.primaryEmailAddressId
    );
    const domain = primary?.emailAddress.split("@")[1]?.toLowerCase();

    if (domain && FREE_EMAIL_DOMAINS.has(domain)) {
      return NextResponse.redirect(new URL("/access-denied", req.url));
    }

    // Corporate email confirmed — cache it in a cookie so we don't hit the
    // Clerk API on every subsequent request.
    const res = NextResponse.next();
    res.cookies.set(CORP_COOKIE, userId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 day
    });
    return res;
  } catch {
    // If the API call fails, let the request through rather than blocking
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
