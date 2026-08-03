import { Plus } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { ArtifactExplorer } from "@/features/artifacts/artifact-explorer";

// Backed live by GET /artifacts, each linked to a Business Object. The
// explorer fetches its own data (see useArtifacts) so this page stays a
// thin Server Component.
export default function ArtifactsPage() {
  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Domain"
            title="Artifacts"
            description="Documents, messages, and records ingested into the platform and linked to a business object."
            action={
              <Button size="sm">
                <Plus className="size-4" strokeWidth={2} />
                Add artifact
              </Button>
            }
          />
        </Reveal>
        <ArtifactExplorer />
      </Section>
    </Container>
  );
}
