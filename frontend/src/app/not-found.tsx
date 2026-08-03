import Link from "next/link";
import { SearchX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container>
      <Section>
        <EmptyState
          icon={SearchX}
          title="Page not found"
          description="The page you're looking for doesn't exist or may have moved."
          action={
            <Link href="/dashboard">
              <Button size="sm" variant="secondary">
                Back to Dashboard
              </Button>
            </Link>
          }
        />
      </Section>
    </Container>
  );
}
