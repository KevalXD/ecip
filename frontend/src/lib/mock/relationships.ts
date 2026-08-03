import type { Relationship, TimelineEvent, EvidenceReference } from "@/lib/types";

export const relationships: Relationship[] = [
  { id: "rel-1", businessObjectId: "bo-sso", type: "OWNS", label: "Owned by", targetLabel: "Platform Engineering", targetType: "person" },
  { id: "rel-2", businessObjectId: "bo-sso", type: "BLOCKS", label: "Blocks", targetLabel: "Q3 Rollout", targetType: "businessObject" },
  { id: "rel-3", businessObjectId: "bo-sso", type: "APPROVED_BY", label: "Pending approval from", targetLabel: "Security Team", targetType: "person" },
  { id: "rel-4", businessObjectId: "bo-sso", type: "REFERENCES", label: "References", targetLabel: "SEC-4471", targetType: "artifact" },

  { id: "rel-5", businessObjectId: "bo-northwind", type: "PART_OF", label: "Governed by", targetLabel: "Master Services Agreement", targetType: "businessObject" },
  { id: "rel-6", businessObjectId: "bo-northwind", type: "OWNS", label: "Owned by", targetLabel: "Vendor Management", targetType: "person" },
  { id: "rel-7", businessObjectId: "bo-northwind", type: "BLOCKS", label: "Blocks", targetLabel: "Regional Pipeline Rollout", targetType: "businessObject" },

  { id: "rel-8", businessObjectId: "bo-acme", type: "OWNS", label: "Owned by", targetLabel: "Account Management", targetType: "person" },
  { id: "rel-9", businessObjectId: "bo-acme", type: "REFERENCES", label: "References", targetLabel: "Renewal record", targetType: "artifact" },

  { id: "rel-10", businessObjectId: "bo-apollo", type: "OWNS", label: "Owned by", targetLabel: "AI Platform Team", targetType: "person" },
  { id: "rel-11", businessObjectId: "bo-apollo", type: "APPROVED_BY", label: "Approved by", targetLabel: "Finance", targetType: "person" },

  { id: "rel-12", businessObjectId: "bo-contract-4471", type: "PART_OF", label: "Governs", targetLabel: "Northwind Logistics", targetType: "businessObject" },
];

export const timelineEvents: TimelineEvent[] = [
  { id: "evt-1", businessObjectId: "bo-sso", title: "Design review requested security sign-off", timestamp: "2026-06-12T10:00:00Z", artifactId: "art-1", confidence: 0.9 },
  { id: "evt-2", businessObjectId: "bo-sso", title: "SEC-4471 opened, blocking rollout", timestamp: "2026-06-14T08:30:00Z", artifactId: "art-2", confidence: 0.95 },
  { id: "evt-3", businessObjectId: "bo-sso", title: "Rollout coordination started in #platform-eng", timestamp: "2026-06-21T15:45:00Z", artifactId: "art-4", confidence: 0.82 },
  { id: "evt-4", businessObjectId: "bo-sso", title: "Security review still pending, escalated to leadership", timestamp: "2026-07-20T11:05:00Z", confidence: 0.7 },

  { id: "evt-5", businessObjectId: "bo-northwind", title: "Vendor onboarding completed", timestamp: "2026-01-25T09:10:00Z", artifactId: "art-8", confidence: 0.88 },
  { id: "evt-6", businessObjectId: "bo-northwind", title: "Pipeline delay incident reported", timestamp: "2026-07-09T13:20:00Z", artifactId: "art-9", confidence: 0.6 },
  { id: "evt-7", businessObjectId: "bo-northwind", title: "Vendor scorecard updated", timestamp: "2026-07-10T08:15:00Z", confidence: 0.72 },

  { id: "evt-8", businessObjectId: "bo-acme", title: "Client raised escalation on support SLA", timestamp: "2026-07-14T16:10:00Z", artifactId: "art-10", confidence: 0.79 },
  { id: "evt-9", businessObjectId: "bo-acme", title: "Renewal terms drafted", timestamp: "2026-06-22T09:00:00Z", artifactId: "art-5", confidence: 0.85 },

  { id: "evt-10", businessObjectId: "bo-apollo", title: "Project kickoff", timestamp: "2026-05-03T09:30:00Z", artifactId: "art-7", confidence: 0.93 },
  { id: "evt-11", businessObjectId: "bo-apollo", title: "Budget approved by Finance", timestamp: "2026-07-01T08:05:00Z", artifactId: "art-12", confidence: 0.97 },
  { id: "evt-12", businessObjectId: "bo-apollo", title: "Inference stack proposal submitted for review", timestamp: "2026-07-18T11:00:00Z", artifactId: "art-6", confidence: 0.55 },
];

export const evidenceReferences: EvidenceReference[] = [
  { id: "ev-1", artifactId: "art-1", businessObjectId: "bo-sso", excerpt: "We need security sign-off before this ships to prod.", sourceLabel: "Email · Jun 12", timestamp: "2026-06-12T10:00:00Z", confidence: 0.9 },
  { id: "ev-2", artifactId: "art-2", businessObjectId: "bo-sso", excerpt: "Ticket opened to track outstanding security review for SSO cutover.", sourceLabel: "SEC-4471 · Jun 14", timestamp: "2026-06-14T08:30:00Z", confidence: 0.95 },
  { id: "ev-3", artifactId: "art-4", businessObjectId: "bo-sso", excerpt: "Rollout window confirmed pending final approval from security.", sourceLabel: "#platform-eng · Jun 21", timestamp: "2026-06-21T15:45:00Z", confidence: 0.82 },
  { id: "ev-4", artifactId: "art-9", businessObjectId: "bo-northwind", excerpt: "Regional pipeline delayed 6 hours due to upstream vendor outage.", sourceLabel: "Incident report · Jul 9", timestamp: "2026-07-09T13:20:00Z", confidence: 0.6 },
];

export function getRelationshipsByBusinessObjectId(id: string) {
  return relationships.filter((r) => r.businessObjectId === id);
}
export function getTimelineByBusinessObjectId(id: string) {
  return timelineEvents
    .filter((e) => e.businessObjectId === id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
export function getEvidenceByBusinessObjectId(id: string) {
  return evidenceReferences.filter((e) => e.businessObjectId === id);
}
