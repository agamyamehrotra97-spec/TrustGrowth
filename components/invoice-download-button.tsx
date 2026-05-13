"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function InvoiceDownloadButton({ invoiceId }: { invoiceId: string }) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}`);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `TrustGrowth-Invoice.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // silent — button goes back to ready
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="ghost" onClick={handleDownload} disabled={loading}>
      {loading ? "Generating invoice…" : "↓ Download GST Invoice (PDF)"}
    </Button>
  );
}
