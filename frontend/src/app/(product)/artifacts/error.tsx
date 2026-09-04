"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ErrorState } from "@/components/ui/error-state";

// Catches failures from this route's own server-side fetch (the
// Business Object list used to populate the create-artifact dialog's
// picker) — the artifact list itself is fetched client-side by
// ArtifactExplorer/useArtifacts and has its own inline ErrorState.
export default function ArtifactsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container>
      <Section>
        <ErrorState title="Couldn't load this page" error={error} onRetry={reset} />
      </Section>
    </Container>
  );
}
