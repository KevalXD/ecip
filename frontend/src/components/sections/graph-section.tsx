import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { IntelligenceGraph } from "@/components/graph/intelligence-graph";

export function GraphSection() {
  return (
    <Section className="border-b border-border">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow="Structure"
            title="Every insight traces back to its origin"
            description="Business objects connect through relationships to the artifacts that support them — and every insight cites the evidence it came from. Illustrative data shown; connects to live entities once relationship discovery ships."
          />
        </Reveal>
        <Reveal delay={0.08}>
          <div className="rounded-lg border border-border bg-ink-raised px-4 py-8 sm:px-8">
            <IntelligenceGraph />
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
