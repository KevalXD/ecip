import { apiRequest, fallbackPagination, type ListResult } from "./http-client";
import type { Artifact, ArtifactType, ProcessingStatus } from "@/lib/types";

const RESOURCE = "/artifacts";

export interface ListArtifactsParams {
  page?: number;
  limit?: number;
  businessObjectId?: string;
  type?: ArtifactType;
  processingStatus?: ProcessingStatus;
  search?: string;
  sortBy?: "uploadedAt" | "title" | "fileName";
  sortOrder?: "asc" | "desc";
}

export interface CreateArtifactPayload {
  businessObjectId: string;
  title: string;
  type: ArtifactType;
  source: string;
  fileName?: string | null;
  mimeType?: string | null;
  extractedText?: string | null;
  checksum?: string | null;
  processingStatus?: ProcessingStatus;
}

export type UpdateArtifactPayload = Partial<Omit<CreateArtifactPayload, "businessObjectId">>;

/**
 * Typed service for `GET|POST|PATCH|DELETE /artifacts` (API.md §17).
 * Framework-agnostic — safe to call from Server Components and from
 * Client Components (via the `useArtifacts`/`useArtifact` hooks).
 */
export const artifactsApi = {
  async list(params: ListArtifactsParams = {}, init?: RequestInit): Promise<ListResult<Artifact>> {
    const envelope = await apiRequest<Artifact[]>(RESOURCE, { query: { ...params }, ...init });
    return {
      items: envelope.data,
      pagination: envelope.meta?.pagination ?? fallbackPagination(envelope.data.length),
    };
  },

  async get(id: string, init?: RequestInit): Promise<Artifact> {
    const envelope = await apiRequest<Artifact>(`${RESOURCE}/${id}`, init);
    return envelope.data;
  },

  async create(payload: CreateArtifactPayload, init?: RequestInit): Promise<Artifact> {
    const envelope = await apiRequest<Artifact>(RESOURCE, { method: "POST", body: payload, ...init });
    return envelope.data;
  },

  async update(id: string, payload: UpdateArtifactPayload, init?: RequestInit): Promise<Artifact> {
    const envelope = await apiRequest<Artifact>(`${RESOURCE}/${id}`, { method: "PATCH", body: payload, ...init });
    return envelope.data;
  },

  async remove(id: string, init?: RequestInit): Promise<void> {
    await apiRequest<void>(`${RESOURCE}/${id}`, { method: "DELETE", ...init });
  },
};
