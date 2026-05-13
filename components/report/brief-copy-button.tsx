"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function BriefCopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select a textarea
    }
  }

  return (
    <Button variant="ghost" onClick={handleCopy}>
      {copied ? "✓ Copied" : "Copy brief to clipboard"}
    </Button>
  );
}
