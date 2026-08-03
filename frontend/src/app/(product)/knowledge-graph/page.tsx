import { Share2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";

// Reserved route: Entity, Relationship, and graph-mapping models are
// planned backend capability, not yet implemented (see Database.md §19-20).
export default function KnowledgeGraphPage() {
  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Reserved"
            title={
              <span className="flex items-center gap-3">
                Knowledge Graph
                <Badge variant="outline">Planned</Badge>
              </span>
            }
            description="Visualized relationships between entities extracted from your business objects and artifacts."
          />
        </Reveal>
        <Reveal delay={0.05}>
          <EmptyState
            icon={Share2}
            title="Awaiting relationship discovery"
            description="This view will activate once entity extraction and relationship discovery ship on the backend."
          />
        </Reveal>
      </Section>
    </Container>
  );
}
