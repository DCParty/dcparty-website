import { DarkShell } from "@/components/site/ui";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import type { PartnerLogo, WorkItem } from "@/lib/types";
import { CasesSection } from "./CasesSection";
import { EnginesSection } from "./EnginesDemo";
import { FaqSection } from "./FaqSection";
import { PricingSection } from "./PricingSection";
import { CompareSection, FinalCta, Hero, ProcessSection, TrustSection } from "./StaticSections";

export function HomePage({ works, logos }: { works: WorkItem[]; logos: PartnerLogo[] }) {
  return (
    <DarkShell>
      <SiteNav />
      <main>
        <Hero />
        <TrustSection logos={logos} />
        <CompareSection />
        <EnginesSection />
        <CasesSection works={works} />
        <ProcessSection />
        <PricingSection />
        <FaqSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </DarkShell>
  );
}
