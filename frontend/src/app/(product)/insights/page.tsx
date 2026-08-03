import { Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";

// Reserved route: Recommendation model and AI pipeline are planned
// backend capability, not yet implemented (see API.md §3, Database.md §19).
export default function InsightsPage() {
  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Reserved"
            title={
              <span className="flex items-center gap-3">
                Insights
                <Badge variant="outline">Planned</Badge>
              </span>
            }
            description="AI-generated recommendations, conflicts, and timeline summaries surfaced from your context."
          />
        </Reveal>
        <Reveal delay={0.05}>
          <EmptyState
            icon={Sparkles}
            title="No insights generated yet"
            description="This view will activate once the AI pipeline and recommendation engine ship on the backend."
          />
        </Reveal>
      </Section>
    </Container>
  );
}
