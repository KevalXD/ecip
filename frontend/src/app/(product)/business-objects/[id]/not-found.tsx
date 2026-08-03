import Link from "next/link";
import { SearchX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export default function BusinessObjectNotFound() {
  return (
    <Container>
      <Section>
        <EmptyState
          icon={SearchX}
          title="Business object not found"
          description="It may have been deleted, or the link may be incorrect."
          action={
            <Link href="/business-objects">
              <Button size="sm" variant="secondary">
                Back to Business Objects
              </Button>
            </Link>
          }
        />
      </Section>
    </Container>
  );
}
