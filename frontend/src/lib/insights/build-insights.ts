import type { LucideIcon } from "lucide-react";
import { AlertTriangle as AlertTriangleIcon, Clock as ClockIcon, FileWarning as FileWarningIcon, Gauge as GaugeIcon, Inbox as InboxIcon } from "lucide-react";
import type { BusinessObject, Artifact } from "@/lib/types";

export type InsightSeverity = "info" | "warning" | "danger";

export interface InsightItem {
  label: string;
  href: string;
}

export interface Insight {
  id: string;
  severity: InsightSeverity;
  icon: LucideIcon;
  title: string;
  description: string;
  items: InsightItem[];
  /** Total match count, which may exceed `items.length` (items is capped for display). */
  count: number;
}

const STALE_DAYS = 30;
const STUCK_HOURS = 24;
const LOW_CONFIDENCE = 0.4;
const MAX_ITEMS_SHOWN = 4;

function daysSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 86_400_000;
}

function hoursSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 3_600_000;
}

function toInsight(
  id: string,
  severity: InsightSeverity,
  icon: LucideIcon,
  title: string,
  description: string,
  items: InsightItem[]
): Insight | null {
  if (items.length === 0) return null;
  return { id, severity, icon, title, description, items: items.slice(0, MAX_ITEMS_SHOWN), count: items.length };
}

/**
 * Deterministic, rule-based findings computed directly from live
 * Business Object / Artifact fields — no LLM, no generated summaries.
 * This is Insights v1: real signal today, not a stand-in for the
 * AI-generated recommendations API.md §21–22 describes (which the
 * Insights page still calls out separately as "Planned").
 */
export function buildInsights(businessObjects: BusinessObject[]): Insight[] {
  const artifacts: Artifact[] = businessObjects.flatMap((bo) => bo.artifacts ?? []);

  const failedArtifacts = artifacts.filter((a) => a.processingStatus === "FAILED");
  const orphanedBusinessObjects = businessObjects.filter((bo) => bo.sourceCount === 0);
  const underReview = businessObjects.filter((bo) => bo.status === "UNDER_REVIEW");
  const lowConfidenceActive = businessObjects.filter((bo) => bo.status === "ACTIVE" && bo.confidence < LOW_CONFIDENCE);
  const staleActive = businessObjects.filter(
    (bo) => bo.status === "ACTIVE" && (!bo.lastArtifactAt || daysSince(bo.lastArtifactAt) > STALE_DAYS)
  );
  const stuckProcessing = artifacts.filter(
    (a) => (a.processingStatus === "QUEUED" || a.processingStatus === "PROCESSING") && hoursSince(a.uploadedAt) > STUCK_HOURS
  );

  const insights = [
    toInsight(
      "failed-artifacts",
      "danger",
      FileWarningIcon,
      "Artifacts failed processing",
      `${failedArtifacts.length} artifact${failedArtifacts.length === 1 ? "" : "s"} failed and may need to be re-uploaded.`,
      failedArtifacts.map((a) => ({ label: a.title, href: `/business-objects/${a.businessObjectId}` }))
    ),
    toInsight(
      "stuck-processing",
      "warning",
      ClockIcon,
      "Artifacts stuck in processing",
      `${stuckProcessing.length} artifact${stuckProcessing.length === 1 ? "" : "s"} have been queued or processing for over ${STUCK_HOURS}h.`,
      stuckProcessing.map((a) => ({ label: a.title, href: `/business-objects/${a.businessObjectId}` }))
    ),
    toInsight(
      "under-review",
      "warning",
      AlertTriangleIcon,
      "Business objects awaiting review",
      `${underReview.length} business object${underReview.length === 1 ? "" : "s"} ${underReview.length === 1 ? "is" : "are"} marked Under review.`,
      underReview.map((bo) => ({ label: bo.title, href: `/business-objects/${bo.id}` }))
    ),
    toInsight(
      "low-confidence-active",
      "warning",
      GaugeIcon,
      "Active business objects with low confidence",
      `${lowConfidenceActive.length} Active business object${lowConfidenceActive.length === 1 ? "" : "s"} ${lowConfidenceActive.length === 1 ? "is" : "are"} below ${Math.round(LOW_CONFIDENCE * 100)}% confidence.`,
      lowConfidenceActive.map((bo) => ({ label: bo.title, href: `/business-objects/${bo.id}` }))
    ),
    toInsight(
      "orphaned-business-objects",
      "info",
      InboxIcon,
      "Business objects with no artifacts",
      `${orphanedBusinessObjects.length} business object${orphanedBusinessObjects.length === 1 ? "" : "s"} ${orphanedBusinessObjects.length === 1 ? "has" : "have"} no linked artifacts yet.`,
      orphanedBusinessObjects.map((bo) => ({ label: bo.title, href: `/business-objects/${bo.id}` }))
    ),
    toInsight(
      "stale-active",
      "info",
      ClockIcon,
      "Active business objects gone quiet",
      `${staleActive.length} Active business object${staleActive.length === 1 ? "" : "s"} ${staleActive.length === 1 ? "hasn't" : "haven't"} had a new artifact in over ${STALE_DAYS} days.`,
      staleActive.map((bo) => ({ label: bo.title, href: `/business-objects/${bo.id}` }))
    ),
  ].filter((insight): insight is Insight => insight !== null);

  // Danger first, then warning, then info.
  const order: Record<InsightSeverity, number> = { danger: 0, warning: 1, info: 2 };
  return insights.sort((a, b) => order[a.severity] - order[b.severity]);
}
