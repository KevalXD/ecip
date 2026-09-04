import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { BusinessObjectExplorer } from "@/features/business-objects/business-object-explorer";
import { CreateBusinessObjectDialog } from "@/features/business-objects/create-business-object-dialog";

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
            action={<CreateBusinessObjectDialog />}
          />
        </Reveal>
        <BusinessObjectExplorer />
      </Section>
    </Container>
  );
}
