import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileStack, Share2, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import { BusinessObjectStatusBadge } from "@/components/information/status-badge";
import { ConfidenceScore } from "@/components/information/confidence-score";
import { Timeline } from "@/components/information/timeline";
import { ArtifactRow } from "@/components/information/artifact-cards";
import { EntityPanel } from "@/components/information/entity-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { businessObjectsApi } from "@/lib/api/business-objects";
import { entitiesApi } from "@/lib/api/entities";
import { ApiError } from "@/lib/api/errors";
import { getBusinessObjectTypeMeta } from "@/lib/meta";
import { formatDate } from "@/lib/format";
import type { TimelineEvent } from "@/lib/types";

// Always fetch fresh data from the backend at request time — Business
// Objects can be created/updated at any time, so this route can't be
// statically prerendered.
export const dynamic = "force-dynamic";

// Backed live by GET /business-objects/:id and (since Tier 2 Step 5) GET
// /business-objects/:id/entities. Relationships and evidence references
// are still AI-pipeline concepts with no backend implementation yet
// (API.md §19 — relationship inference hasn't been built) — shown as
// "Planned", matching the treatment already used on the Knowledge Graph
// route. Extracted Entities below IS real: it's a direct read of the
// Entity/EntityMention rows Step 4's extraction pipeline already
// persists, not mock data. The timeline is also real: derived from this
// business object's and its artifacts' actual createdAt/uploadedAt
// timestamps.
export default async function BusinessObjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const businessObject = await businessObjectsApi.get(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.kind === "not_found") {
      notFound();
    }
    throw error;
  });

  const entities = await entitiesApi.listForBusinessObject(id);

  const meta = getBusinessObjectTypeMeta(businessObject.type);
  const relatedArtifacts = businessObject.artifacts ?? [];

  const timeline: TimelineEvent[] = [
    {
      id: `${businessObject.id}-created`,
      businessObjectId: businessObject.id,
      title: `${businessObject.title} discovered`,
      timestamp: businessObject.createdAt,
    },
    ...relatedArtifacts.map((artifact) => ({
      id: `${artifact.id}-uploaded`,
      businessObjectId: businessObject.id,
      title: `Artifact uploaded: ${artifact.title}`,
      timestamp: artifact.uploadedAt,
      artifactId: artifact.id,
    })),
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <Container>
      <Section className="pb-6">
        <Reveal>
          <Link
            href="/business-objects"
            className="inline-flex items-center gap-1.5 text-body-sm text-fg-tertiary hover:text-fg-secondary transition-colors"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.75} />
            Business Objects
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-surface-hover text-fg-secondary">
                <meta.icon className="size-[22px]" strokeWidth={1.75} />
              </span>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-heading-1 text-fg">{businessObject.title}</h1>
                  <BusinessObjectStatusBadge status={businessObject.status} />
                </div>
                <p className="mt-1 text-caption">
                  {meta.label} · Updated {formatDate(businessObject.updatedAt)}
                </p>
                {businessObject.description && (
                  <p className="mt-3 text-body text-fg-secondary max-w-[64ch]">{businessObject.description}</p>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section className="pt-0 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="flex flex-col gap-10">
          <Reveal>
            <div>
              <h2 className="text-heading-2 text-fg mb-4">
                Extracted entities <span className="text-fg-tertiary font-normal">({entities.length})</span>
              </h2>
              {entities.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No entities extracted yet"
                  description="Entities appear here once the extraction pipeline has run against this business object's synthetic artifacts."
                />
              ) : (
                <EntityPanel entities={entities} />
              )}
            </div>
          </Reveal>

          <Reveal delay={0.03}>
            <div>
              <h2 className="text-heading-2 text-fg mb-4 flex items-center gap-3">
                Relationships <Badge variant="outline">Planned</Badge>
              </h2>
              <EmptyState
                icon={Share2}
                title="Awaiting relationship discovery"
                description="This view will activate once entity extraction and relationship discovery ship on the backend (API.md §19)."
              />
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div>
              <h2 className="text-heading-2 text-fg mb-4">Timeline</h2>
              <Timeline events={timeline} />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div>
              <h2 className="text-heading-2 text-fg mb-4">
                Connected artifacts <span className="text-fg-tertiary font-normal">({relatedArtifacts.length})</span>
              </h2>
              {relatedArtifacts.length === 0 ? (
                <EmptyState icon={FileStack} title="No artifacts linked yet" description="Artifacts added to this business object will appear here." />
              ) : (
                <div className="flex flex-col gap-2">
                  {relatedArtifacts.map((artifact) => (
                    <ArtifactRow key={artifact.id} artifact={artifact} />
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          <Reveal>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="text-heading-3 text-fg mb-4">Confidence</h2>
              <ConfidenceScore confidence={businessObject.confidence} />
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div>
              <h2 className="text-heading-3 text-fg mb-4">
                Evidence references <Badge variant="outline">Planned</Badge>
              </h2>
              <p className="text-body-sm text-fg-tertiary">
                Evidence excerpts will appear here once artifact text extraction ships on the backend.
              </p>
            </div>
          </Reveal>
        </div>
      </Section>
    </Container>
  );
}
