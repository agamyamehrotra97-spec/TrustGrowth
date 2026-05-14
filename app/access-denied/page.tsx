import { SignOutButton } from "@clerk/nextjs";

export default function AccessDeniedPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-paper px-4 text-center">
      <div className="max-w-[480px]">
        <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-4">
          Access restricted
        </p>
        <h1 className="text-[32px] font-bold text-ink tracking-tight mb-4">
          Corporate email required
        </h1>
        <p className="text-[15px] text-ink-3 max-w-md mb-8 leading-[1.65]">
          TrustGrowth is available exclusively to users with a corporate or
          institutional email address. Personal email accounts (Gmail, Yahoo,
          Outlook, etc.) are not permitted.
        </p>
        <p className="text-[13px] text-ink-3 max-w-md mb-10 leading-[1.65]">
          Please sign in again with your work email, or contact your
          administrator if you believe this is a mistake.
        </p>
        <SignOutButton redirectUrl="/sign-in">
          <button className="h-11 px-6 bg-accent text-white text-[14px] font-semibold rounded-md hover:bg-accent-dim transition-colors">
            Sign out and try again
          </button>
        </SignOutButton>
      </div>
    </main>
  );
}
