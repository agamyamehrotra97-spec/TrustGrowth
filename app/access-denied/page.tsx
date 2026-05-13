import { SignOutButton } from "@clerk/nextjs";

export default function AccessDeniedPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#f5f0e8] px-4 text-center">
      <h1 className="text-3xl font-bold text-[#1a1612] mb-4">
        Corporate email required
      </h1>
      <p className="text-[#1a1612]/70 max-w-md mb-8">
        TrustGrowth is available exclusively to users with a corporate or
        institutional email address. Personal email accounts (Gmail, Yahoo,
        Outlook, etc.) are not permitted.
      </p>
      <p className="text-[#1a1612]/60 max-w-md mb-10 text-sm">
        Please sign in again with your work email, or contact your administrator
        if you believe this is a mistake.
      </p>
      <SignOutButton redirectUrl="/sign-in">
        <button className="bg-[#1a1612] text-[#f5f0e8] px-6 py-3 text-sm font-medium hover:opacity-80 transition-opacity">
          Sign out and try again
        </button>
      </SignOutButton>
    </main>
  );
}
