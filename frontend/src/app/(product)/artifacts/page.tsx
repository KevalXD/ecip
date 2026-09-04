import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { ArtifactExplorer } from "@/features/artifacts/artifact-explorer";
import { CreateArtifactDialog } from "@/features/artifacts/create-artifact-dialog";
import { businessObjectsApi } from "@/lib/api/business-objects";

// Always fetch a fresh Business Object list for the create-artifact
// dialog's picker — it can't be statically prerendered against a
// backend where records are created at any time.
export const dynamic = "force-dynamic";

// The artifact list itself is backed live by GET /artifacts, fetched
// client-side by the explorer (see useArtifacts) so that piece stays a
// thin Server Component. This page additionally fetches Business Objects
// server-side, only to populate the "which business object does this
// belong to" picker in the create dialog.
export default async function ArtifactsPage() {
  const { items: businessObjects } = await businessObjectsApi.list({ limit: 100 });

  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Domain"
            title="Artifacts"
            description="Documents, messages, and records ingested into the platform and linked to a business object."
            action={
              <CreateArtifactDialog
                businessObjectOptions={businessObjects.map((bo) => ({ id: bo.id, title: bo.title }))}
              />
            }
          />
        </Reveal>
        <ArtifactExplorer />
      </Section>
    </Container>
  );
}
