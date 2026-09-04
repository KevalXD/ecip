import { Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/motion/reveal";
import { StaggerGroup, StaggerChild } from "@/components/motion/stagger-group";
import { KpiCard } from "@/components/information/kpi-card";
import { ActivityFeed } from "@/components/information/activity-feed";
import { ConfidenceBreakdown } from "@/components/information/confidence-breakdown";
import { businessObjectsApi } from "@/lib/api/business-objects";
import { artifactsApi } from "@/lib/api/artifacts";
import { formatConfidence } from "@/lib/format";
import type { ActivityItem, Kpi } from "@/lib/types";

// Always fetch fresh business objects/artifacts from the backend at
// request time — this page can't be statically prerendered, and
// shouldn't be (the backend has no cache-invalidation story yet).
export const dynamic = "force-dynamic";

// KPIs, the confidence breakdown, and the activity feed are all computed
// from live data (GET /business-objects, GET /artifacts) — `limit: 100`
// is a pragmatic stand-in for "all records" until a dedicated aggregation
// endpoint exists (see FrontendArchitecture.md §7). Intelligence briefs
// and evidence surfacing are AI-pipeline outputs with no backend
// implementation yet (API.md §18–22), so — same treatment as Knowledge
// Graph and Insights — they render as an explicit "Planned" empty state
// rather than mock content standing in for them.
export default async function DashboardPage() {
  const [businessObjectPage, artifactPage] = await Promise.all([
    businessObjectsApi.list({ limit: 100 }),
    artifactsApi.list({ limit: 100 }),
  ]);

  const businessObjects = businessObjectPage.items;
  const artifacts = artifactPage.items;

  const activeCount = businessObjects.filter((bo) => bo.status === "ACTIVE").length;
  const failedArtifacts = artifacts.filter((a) => a.processingStatus === "FAILED").length;
  const avgConfidence =
    businessObjects.length > 0
      ? formatConfidence(businessObjects.reduce((sum, bo) => sum + bo.confidence, 0) / businessObjects.length)
      : undefined;

  const kpis: Kpi[] = [
    { id: "kpi-total-bo", label: "Business objects", value: String(businessObjectPage.pagination.total) },
    { id: "kpi-active", label: "Active business objects", value: String(activeCount) },
    { id: "kpi-artifacts", label: "Artifacts indexed", value: String(artifactPage.pagination.total) },
    { id: "kpi-confidence", label: "Avg. confidence", value: avgConfidence !== undefined ? `${avgConfidence}%` : "—" },
  ];

  // Real activity, derived from actual createdAt/uploadedAt timestamps —
  // not a substitute for the "insight_generated"/"conflict_detected" AI
  // events, which have no backend source yet and are simply omitted
  // rather than faked.
  const activityFeed: ActivityItem[] = [
    ...businessObjects.map((bo) => ({
      id: `bo-${bo.id}`,
      kind: "status_changed" as const,
      label: "Business object discovered",
      targetLabel: bo.title,
      timestamp: bo.createdAt,
    })),
    ...artifacts.map((artifact) => ({
      id: `artifact-${artifact.id}`,
      kind: "artifact_added" as const,
      label: "Artifact added",
      targetLabel: artifact.title,
      timestamp: artifact.uploadedAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Overview"
            title="Dashboard"
            description="Organizational activity and confidence across every business object and artifact tracked today."
          />
        </Reveal>

        <StaggerGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <StaggerChild key={kpi.id}>
              <KpiCard kpi={kpi} />
            </StaggerChild>
          ))}
        </StaggerGroup>
      </Section>

      <Section className="pt-0 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="flex flex-col gap-10">
          <div>
            <Reveal>
              <h2 className="text-heading-2 text-fg mb-4 flex items-center gap-3">
                Recent intelligence briefs <Badge variant="outline">Planned</Badge>
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <EmptyState
                icon={Sparkles}
                title="No briefs generated yet"
                description="This view will activate once the AI pipeline and recommendation engine ship on the backend (API.md §21–22)."
              />
            </Reveal>
          </div>

          {failedArtifacts > 0 && (
            <Reveal delay={0.08}>
              <p className="text-body-sm text-fg-tertiary">
                <span className="text-danger font-medium">{failedArtifacts}</span> artifact
                {failedArtifacts === 1 ? "" : "s"} failed processing —{" "}
                <a href="/artifacts" className="text-accent hover:underline">
                  review in Artifacts
                </a>
                .
              </p>
            </Reveal>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          <Reveal>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="text-heading-3 text-fg mb-4">Confidence by business object</h2>
              {businessObjects.length === 0 ? (
                <p className="text-body-sm text-fg-tertiary">No business objects yet.</p>
              ) : (
                <ConfidenceBreakdown businessObjects={businessObjects} />
              )}
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="text-heading-3 text-fg mb-4">Activity</h2>
              {activityFeed.length === 0 ? (
                <p className="text-body-sm text-fg-tertiary">No activity yet.</p>
              ) : (
                <ActivityFeed items={activityFeed} />
              )}
            </div>
          </Reveal>
        </div>
      </Section>
    </Container>
  );
}
