import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { LoadingState } from "@/components/ui/loading-state";

export default function ArtifactsLoading() {
  return (
    <Container>
      <Section>
        <LoadingState label="Loading artifacts…" fullBleed />
      </Section>
    </Container>
  );
}
