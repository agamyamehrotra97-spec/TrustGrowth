"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function StripeCheckoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/stripe/create-checkout", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError((body as { error?: string }).error ?? "Failed to create checkout session");
        return;
      }
      const { url } = await res.json() as { url: string };
      window.location.href = url;
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button variant="ghost" onClick={handleCheckout} disabled={loading}>
        {loading ? "Redirecting to Stripe…" : "Pay with Stripe — $250/mo →"}
      </Button>
      {error && (
        <p className="font-mono text-[11px] text-signal-red mt-3">{error}</p>
      )}
    </div>
  );
}
