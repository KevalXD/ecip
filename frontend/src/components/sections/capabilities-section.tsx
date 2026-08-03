import { BrainCircuit, Share2, FileSearch, GitCompareArrows, Lightbulb } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { CapabilityRow } from "./capability-row";
import {
  ContextIntelligenceVisual,
  KnowledgeGraphVisual,
  ArtifactUnderstandingVisual,
  ConflictDetectionVisual,
  RecommendationEngineVisual,
} from "./capability-visuals";

export function CapabilitiesSection() {
  return (
    <Section id="capabilities" className="border-b border-border">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow="Capabilities"
            title="Five capabilities, one investigation workflow"
            description="Each capability feeds the next — from raw artifacts to a decision you can act on with confidence."
          />
        </Reveal>

        <div>
          <CapabilityRow
            icon={BrainCircuit}
            eyebrow="01"
            title="Context Intelligence"
            description="ECIP synthesizes scattered artifacts into an executive summary — always with a confidence score and a path back to the original evidence."
            visual={<ContextIntelligenceVisual />}
          />
          <CapabilityRow
            icon={Share2}
            eyebrow="02"
            title="Knowledge Graph"
            description="Business objects, people, and artifacts are connected as they're discovered, forming a map of how organizational knowledge actually relates."
            visual={<KnowledgeGraphVisual />}
            reverse
          />
          <CapabilityRow
            icon={FileSearch}
            eyebrow="03"
            title="Artifact Understanding"
            description="Emails, tickets, documents, and messages are read in their original form and context — never reduced to disconnected search results."
            visual={<ArtifactUnderstandingVisual />}
          />
          <CapabilityRow
            icon={GitCompareArrows}
            eyebrow="04"
            title="Conflict Detection"
            description="When evidence disagrees, ECIP surfaces the contradiction directly rather than quietly picking a side — investigation stays in your hands."
            visual={<ConflictDetectionVisual />}
            reverse
          />
          <CapabilityRow
            icon={Lightbulb}
            eyebrow="05"
            title="Recommendation Engine"
            description="Every recommendation explains why it exists, citing the specific gaps or risks in the reconstructed context that prompted it."
            visual={<RecommendationEngineVisual />}
          />
        </div>
      </Container>
    </Section>
  );
}
