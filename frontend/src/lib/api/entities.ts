import { apiRequest } from "./http-client";
import type { Entity } from "@/lib/types";

/**
 * Typed service for `GET /business-objects/:businessObjectId/entities`
 * (Tier 2 Step 5 — the first Tier 2 read exposed to the frontend).
 * Framework-agnostic, matching `businessObjectsApi`/`artifactsApi` —
 * plain array response, no pagination envelope (this list is naturally
 * small: capped indirectly by the 50-entity extraction cap per run).
 */
export const entitiesApi = {
  async listForBusinessObject(businessObjectId: string, init?: RequestInit): Promise<Entity[]> {
    const envelope = await apiRequest<Entity[]>(`/business-objects/${businessObjectId}/entities`, init);
    return envelope.data;
  },
};
