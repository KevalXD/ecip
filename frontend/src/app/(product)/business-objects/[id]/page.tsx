import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileStack } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { BusinessObjectStatusBadge } from "@/components/information/status-badge";
import { ConfidenceScore } from "@/components/information/confidence-score";
import { Timeline } from "@/components/information/timeline";
import { EvidenceCard } from "@/components/information/evidence-card";
import { ArtifactRow } from "@/components/information/artifact-cards";
import { RelationshipGraph } from "@/components/graph/relationship-graph";
import { EmptyState } from "@/components/ui/empty-state";
import { businessObjectsApi } from "@/lib/api/business-objects";
import { ApiError } from "@/lib/api/errors";
import { getRelationshipsByBusinessObjectId, getTimelineByBusinessObjectId, getEvidenceByBusinessObjectId } from "@/lib/mock/relationships";
import { getBusinessObjectTypeMeta } from "@/lib/meta";
import { formatDate } from "@/lib/format";

// Always fetch fresh data from the backend at request time — Business
// Objects can be created/updated at any time, so this route can't be
// statically prerendered.
export const dynamic = "force-dynamic";

// Backed live by GET /business-objects/:id. Relationships, timeline, and
// evidence are still frontend-defined mocks — the backend equivalents are
// "Planned" (API.md §18–22), so there's nothing real to fetch for them yet.
// No `generateStaticParams`/static prerendering here: Business Objects are
// created/edited on the backend at any time, so this route renders
// dynamically per-request.
export default async function BusinessObjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const businessObject = await businessObjectsApi.get(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.kind === "not_found") {
      notFound();
    }
    throw error;
  });

  const meta = getBusinessObjectTypeMeta(businessObject.type);
  const relatedArtifacts = businessObject.artifacts ?? [];
  const relationships = getRelationshipsByBusinessObjectId(id);
  const timeline = getTimelineByBusinessObjectId(id);
  const evidence = getEvidenceByBusinessObjectId(id);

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
              <h2 className="text-heading-2 text-fg mb-4">Relationships</h2>
              <div className="rounded-lg border border-border bg-ink-raised px-4 py-6 sm:px-8">
                <RelationshipGraph centerLabel={businessObject.title} relationships={relationships} />
              </div>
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
              <h2 className="text-heading-3 text-fg mb-4">Evidence references</h2>
              {evidence.length === 0 ? (
                <p className="text-body-sm text-fg-tertiary">No evidence extracted yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {evidence.map((e) => (
                    <EvidenceCard key={e.id} evidence={e} />
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </Section>
    </Container>
  );
}
