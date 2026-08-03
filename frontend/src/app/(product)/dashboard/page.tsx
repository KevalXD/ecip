import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { StaggerGroup, StaggerChild } from "@/components/motion/stagger-group";
import { KpiCard } from "@/components/information/kpi-card";
import { BriefCard } from "@/components/information/brief-card";
import { EvidenceCard } from "@/components/information/evidence-card";
import { ActivityFeed } from "@/components/information/activity-feed";
import { ConfidenceBreakdown } from "@/components/information/confidence-breakdown";
import { businessObjectsApi } from "@/lib/api/business-objects";
import { artifactsApi } from "@/lib/api/artifacts";
import { formatConfidence } from "@/lib/format";
import { intelligenceBriefs, activityFeed } from "@/lib/mock/dashboard";
import { evidenceReferences } from "@/lib/mock/relationships";
import type { Kpi } from "@/lib/types";

// Always fetch fresh business objects/artifacts from the backend at
// request time — this page can't be statically prerendered, and
// shouldn't be (the backend has no cache-invalidation story yet).
export const dynamic = "force-dynamic";

// KPIs and the confidence breakdown are computed from live data (GET
// /business-objects, GET /artifacts). Intelligence briefs, activity, and
// evidence stay frontend-defined mocks — the backend's Recommendation/
// Timeline/Entity APIs that would generate them are "Planned" (API.md
// §18–22), and there's no dedicated aggregation endpoint yet either (see
// FrontendArchitecture.md §7), so `limit: 100` is a pragmatic stand-in for
// "all records" until one exists.
export default async function DashboardPage() {
  const [businessObjectPage, artifactPage] = await Promise.all([
    businessObjectsApi.list({ limit: 100 }),
    artifactsApi.list({ limit: 1 }),
  ]);

  const businessObjects = businessObjectPage.items;
  const activeCount = businessObjects.filter((bo) => bo.status === "ACTIVE").length;
  const avgConfidence =
    businessObjects.length > 0
      ? formatConfidence(businessObjects.reduce((sum, bo) => sum + bo.confidence, 0) / businessObjects.length)
      : undefined;

  const kpis: Kpi[] = [
    { id: "kpi-active", label: "Active business objects", value: String(activeCount) },
    { id: "kpi-artifacts", label: "Artifacts indexed", value: String(artifactPage.pagination.total) },
    { id: "kpi-confidence", label: "Avg. confidence", value: avgConfidence !== undefined ? `${avgConfidence}%` : "—" },
    { id: "kpi-conflicts", label: "Open contradictions", value: "—", delta: "Coming soon", trend: "flat" },
  ];

  const recentEvidence = evidenceReferences.slice(0, 3);

  return (
    <Container>
      <Section>
        <Reveal>
          <SectionHeader
            eyebrow="Overview"
            title="Dashboard"
            description="Organizational activity, confidence, and recommended next actions since your last session."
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
              <h2 className="text-heading-2 text-fg mb-4">Recent intelligence briefs</h2>
            </Reveal>
            <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {intelligenceBriefs.map((brief) => (
                <StaggerChild key={brief.id}>
                  <BriefCard brief={brief} />
                </StaggerChild>
              ))}
            </StaggerGroup>
          </div>

          <div>
            <Reveal>
              <h2 className="text-heading-2 text-fg mb-4">Evidence surfaced this week</h2>
            </Reveal>
            <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {recentEvidence.map((evidence) => (
                <StaggerChild key={evidence.id}>
                  <EvidenceCard evidence={evidence} />
                </StaggerChild>
              ))}
            </StaggerGroup>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          <Reveal>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="text-heading-3 text-fg mb-4">Confidence by business object</h2>
              <ConfidenceBreakdown businessObjects={businessObjects} />
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="text-heading-3 text-fg mb-4">Activity</h2>
              <ActivityFeed items={activityFeed} />
            </div>
          </Reveal>
        </div>
      </Section>
    </Container>
  );
}
