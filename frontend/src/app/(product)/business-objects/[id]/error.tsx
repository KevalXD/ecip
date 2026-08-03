"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ErrorState } from "@/components/ui/error-state";

// Next.js error boundary for this route segment — catches anything the
// server-rendered page throws other than `notFound()` (which Next routes
// to `not-found.tsx` instead), e.g. the backend being unreachable.
export default function BusinessObjectDetailError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container>
      <Section>
        <ErrorState title="Couldn't load this business object" error={error} onRetry={reset} />
      </Section>
    </Container>
  );
}
