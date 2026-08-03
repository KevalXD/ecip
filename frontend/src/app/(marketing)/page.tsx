import { HeroSection } from "@/components/sections/hero-section";
import { TransformationSection } from "@/components/sections/transformation-section";
import { GraphSection } from "@/components/sections/graph-section";
import { CapabilitiesSection } from "@/components/sections/capabilities-section";
import { CtaSection } from "@/components/sections/cta-section";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <TransformationSection />
      <GraphSection />
      <CapabilitiesSection />
      <CtaSection />
    </>
  );
}
