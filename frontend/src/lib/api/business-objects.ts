import { apiRequest, fallbackPagination, type ListResult } from "./http-client";
import type { BusinessObject, BusinessObjectStatus } from "@/lib/types";

const RESOURCE = "/business-objects";

export interface ListBusinessObjectsParams {
  page?: number;
  limit?: number;
  type?: string;
  status?: BusinessObjectStatus;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "title" | "confidence";
  sortOrder?: "asc" | "desc";
}

export interface CreateBusinessObjectPayload {
  title: string;
  type: string;
  description?: string | null;
  status?: BusinessObjectStatus;
  confidence?: number;
}

export type UpdateBusinessObjectPayload = Partial<CreateBusinessObjectPayload>;

/**
 * Typed service for `GET|POST|PATCH|DELETE /business-objects` (API.md §16).
 * Framework-agnostic — safe to call from Server Components (dashboard,
 * business object detail page) and from Client Components (via the
 * `useBusinessObjects`/`useBusinessObject` hooks).
 */
export const businessObjectsApi = {
  async list(params: ListBusinessObjectsParams = {}, init?: RequestInit): Promise<ListResult<BusinessObject>> {
    const envelope = await apiRequest<BusinessObject[]>(RESOURCE, { query: { ...params }, ...init });
    return {
      items: envelope.data,
      pagination: envelope.meta?.pagination ?? fallbackPagination(envelope.data.length),
    };
  },

  async get(id: string, init?: RequestInit): Promise<BusinessObject> {
    const envelope = await apiRequest<BusinessObject>(`${RESOURCE}/${id}`, init);
    return envelope.data;
  },

  async create(payload: CreateBusinessObjectPayload, init?: RequestInit): Promise<BusinessObject> {
    const envelope = await apiRequest<BusinessObject>(RESOURCE, { method: "POST", body: payload, ...init });
    return envelope.data;
  },

  async update(id: string, payload: UpdateBusinessObjectPayload, init?: RequestInit): Promise<BusinessObject> {
    const envelope = await apiRequest<BusinessObject>(`${RESOURCE}/${id}`, {
      method: "PATCH",
      body: payload,
      ...init,
    });
    return envelope.data;
  },

  async remove(id: string, init?: RequestInit): Promise<void> {
    await apiRequest<void>(`${RESOURCE}/${id}`, { method: "DELETE", ...init });
  },
};
