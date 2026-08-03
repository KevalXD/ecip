import { Plus } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { BusinessObjectExplorer } from "@/features/business-objects/business-object-explorer";

// Backed live by GET /business-objects. The explorer fetches its own data
// (see useBusinessObjects) so this page stays a thin Server Component.
export default function BusinessObjectsPage() {
  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Domain"
            title="Business Objects"
            description="Projects, clients, vendors, employees, products, and contracts — the core entities everything else connects to."
            action={
              <Button size="sm">
                <Plus className="size-4" strokeWidth={2} />
                New business object
              </Button>
            }
          />
        </Reveal>
        <BusinessObjectExplorer />
      </Section>
    </Container>
  );
}
