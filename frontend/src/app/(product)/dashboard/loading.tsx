import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { LoadingState } from "@/components/ui/loading-state";

export default function DashboardLoading() {
  return (
    <Container>
      <Section>
        <LoadingState label="Loading dashboard…" fullBleed />
      </Section>
    </Container>
  );
}
