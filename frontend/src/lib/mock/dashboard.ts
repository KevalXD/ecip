import type { IntelligenceBrief, ActivityItem } from "@/lib/types";

/**
 * Frontend-only mocks standing in for backend capability that's still
 * "Planned" (API.md §18–22: Recommendation/Timeline/Entity APIs) — KPIs
 * and the confidence breakdown on the dashboard are now computed from
 * live `/business-objects` + `/artifacts` data instead (see
 * app/(product)/dashboard/page.tsx). `businessObjectId` values below are
 * illustrative and won't resolve to a real record until this is backed
 * by a live endpoint.
 */

export const intelligenceBriefs: IntelligenceBrief[] = [
  {
    id: "brief-1",
    businessObjectId: "bo-sso",
    title: "Enterprise SSO Migration",
    summary: "Rollout blocked pending security approval; escalated to leadership after three weeks without sign-off.",
    confidence: 0.88,
    sourceCount: 3,
    generatedAt: "2026-07-20T11:05:00Z",
  },
  {
    id: "brief-2",
    businessObjectId: "bo-northwind",
    title: "Northwind Logistics",
    summary: "Pipeline delay incident traced to upstream vendor outage; vendor scorecard updated to reflect risk.",
    confidence: 0.72,
    sourceCount: 2,
    generatedAt: "2026-07-10T08:15:00Z",
  },
  {
    id: "brief-3",
    businessObjectId: "bo-acme",
    title: "Acme Corporation",
    summary: "Client escalated a support SLA concern days after renewal terms were drafted — worth reviewing before signature.",
    confidence: 0.81,
    sourceCount: 2,
    generatedAt: "2026-07-14T16:10:00Z",
  },
];

export const activityFeed: ActivityItem[] = [
  { id: "act-1", kind: "conflict_detected", label: "Contradiction detected", targetLabel: "Northwind vendor contract terms", timestamp: "2026-07-20T11:05:00Z" },
  { id: "act-2", kind: "artifact_added", label: "Artifact added", targetLabel: "Inference stack proposal", timestamp: "2026-07-18T11:00:00Z" },
  { id: "act-3", kind: "status_changed", label: "Status changed to Active", targetLabel: "Apollo Project", timestamp: "2026-07-18T09:00:00Z" },
  { id: "act-4", kind: "insight_generated", label: "Insight generated", targetLabel: "Acme Corporation", timestamp: "2026-07-14T16:12:00Z" },
  { id: "act-5", kind: "artifact_added", label: "Artifact added", targetLabel: "Client escalation email", timestamp: "2026-07-14T16:10:00Z" },
  { id: "act-6", kind: "artifact_added", label: "Artifact added", targetLabel: "Legal review comments", timestamp: "2026-07-20T10:00:00Z" },
];
