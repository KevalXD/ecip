import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { LoadingState } from "@/components/ui/loading-state";

export default function BusinessObjectDetailLoading() {
  return (
    <Container>
      <Section>
        <LoadingState label="Loading business object…" fullBleed />
      </Section>
    </Container>
  );
}
