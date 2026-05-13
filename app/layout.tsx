import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { WatermarkBanner } from "@/components/watermark-banner";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrustGrowth · AI Project Navigator",
  description:
    "Decision intelligence for industrial capital projects. Structured FEL-1 readiness in under 12 minutes — calibrated to Indian execution reality.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#1a1612",
          colorText: "#1a1612",
          colorBackground: "#f5f0e8",
          colorInputBackground: "#f5f0e8",
          colorInputText: "#1a1612",
          fontFamily: '"Inter Tight", system-ui, sans-serif',
          borderRadius: "0px",
        },
      }}
    >
      <html lang="en">
        <body className="min-h-screen relative">
          {children}
          <WatermarkBanner />
        </body>
      </html>
    </ClerkProvider>
  );
}
