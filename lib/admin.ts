import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

// ─────────────────────────────────────────────────────────────────────────────
// /admin gating.
//
// Set ADMIN_EMAILS in .env.local (comma-separated) to grant operator-console
// access. The route is intentionally unlinked from the user-facing nav —
// access is via direct URL only.
// ─────────────────────────────────────────────────────────────────────────────

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "hk2223@cornell.edu")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdminEmail(user.email)) {
    redirect("/dashboard");
  }
  return user;
}
