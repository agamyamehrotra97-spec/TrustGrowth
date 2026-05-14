import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import { StructuralCauses } from "@/components/marketing/structural-causes";
import { PathwaysBand } from "@/components/marketing/pathways-band";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { OutputSection } from "@/components/marketing/output-section";
import { WhoWeAre } from "@/components/marketing/who-we-are";
import { Pricing } from "@/components/marketing/pricing";
import { FinalCTA } from "@/components/marketing/final-cta";
import { Footer } from "@/components/marketing/footer";

export default function Page() {
  return (
    <main>
      <MarketingNav />
      <Hero />
      <StructuralCauses />
      <PathwaysBand />
      <HowItWorks />
      <OutputSection />
      <WhoWeAre />
      <Pricing />
      <FinalCTA />
      <Footer />
    </main>
  );
}
