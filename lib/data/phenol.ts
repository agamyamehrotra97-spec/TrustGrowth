// ─────────────────────────────────────────────────────────────────────────────
// Email-domain gating. Kept in this module for backward compatibility — the
// report / probe / capex data moved to `lib/data/cases.ts`.
// ─────────────────────────────────────────────────────────────────────────────

export const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk",
  "ymail.com", "rocketmail.com", "hotmail.com", "hotmail.co.uk", "hotmail.co.in",
  "live.com", "outlook.com", "msn.com", "icloud.com", "me.com", "mac.com",
  "aol.com", "protonmail.com", "proton.me", "pm.me", "gmx.com", "gmx.de",
  "mail.com", "zoho.com", "fastmail.com", "hey.com", "tutanota.com",
  "yandex.com", "yandex.ru", "qq.com", "163.com", "126.com", "sina.com",
]);

export function isCorporateEmail(email: string): boolean {
  const domain = email.toLowerCase().split("@")[1];
  if (!domain) return false;
  return !FREE_EMAIL_DOMAINS.has(domain);
}
