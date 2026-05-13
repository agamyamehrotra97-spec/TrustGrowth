import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import { ResearchBand } from "@/components/marketing/research-band";
import { StructuralCauses } from "@/components/marketing/structural-causes";
import { PathwaysBand } from "@/components/marketing/pathways-band";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Pricing } from "@/components/marketing/pricing";
import { WhoWeAre } from "@/components/marketing/who-we-are";
import { FinalCTA } from "@/components/marketing/final-cta";

export default function Page() {
  return (
    <main className="pb-12">
      <MarketingNav />
      <Hero />
      <ResearchBand />
      <StructuralCauses />
      <PathwaysBand />
      <HowItWorks />
      <Pricing />
      <WhoWeAre />
      <FinalCTA />
    </main>
  );
}
