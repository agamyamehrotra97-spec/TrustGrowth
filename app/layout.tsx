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
          colorPrimary: "#1B5C3A",
          colorText: "#101C27",
          colorBackground: "#FFFFFF",
          colorInputBackground: "#FFFFFF",
          colorInputText: "#101C27",
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          borderRadius: "8px",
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
