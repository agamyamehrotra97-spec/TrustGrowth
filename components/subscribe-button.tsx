"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window.Razorpay !== "undefined") {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function SubscribeButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  async function handleSubscribe() {
    setLoading(true);
    setError(null);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError("Could not load payment gateway. Check your internet connection.");
        return;
      }

      // Create Razorpay order server-side
      const orderRes = await fetch("/api/subscribe/create-order", { method: "POST" });
      if (!orderRes.ok) {
        const body = await orderRes.json().catch(() => ({}));
        setError(body.error ?? "Failed to create order");
        return;
      }
      const { orderId, amount, currency, keyId, prefill, invoiceNo } =
        await orderRes.json() as {
          orderId: string;
          amount: number;
          currency: string;
          keyId: string;
          prefill: { name: string; email: string };
          invoiceNo: string;
        };

      // Open Razorpay checkout
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:         keyId,
          amount,
          currency,
          order_id:    orderId,
          name:        "TrustGrowth",
          description: "Standard Subscription — Monthly",
          image:       "/favicon.ico",
          prefill,
          notes:       { invoiceNo },
          theme:       { color: "#b8471f" },
          modal: {
            ondismiss: () => reject(new Error("dismissed")),
          },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            // Verify payment server-side
            const verifyRes = await fetch("/api/subscribe/verify", {
              method:  "POST",
              headers: { "Content-Type": "application/json" },
              body:    JSON.stringify(response),
            });

            if (!verifyRes.ok) {
              reject(new Error("Verification failed"));
              return;
            }

            const { invoiceId } = await verifyRes.json() as { invoiceId: string };

            // Navigate to success page
            router.push(`/subscribe/success?invoiceId=${invoiceId}`);
            resolve();
          },
        });

        rzp.open();
      });
    } catch (err) {
      if (err instanceof Error && err.message !== "dismissed") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button onClick={handleSubscribe} disabled={loading}>
        {loading ? "Opening payment gateway…" : "Subscribe — ₹19,588/mo (incl. GST) →"}
      </Button>
      {error && (
        <p className="font-mono text-[11px] text-signal-red mt-3">{error}</p>
      )}
    </div>
  );
}
