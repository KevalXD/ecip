import { API_BASE_URL } from "./config";
import { ApiError } from "./errors";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/** Shared shape returned by every `list()` service method. */
export interface ListResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export function fallbackPagination(count: number): PaginationMeta {
  return { total: count, page: 1, limit: count, pages: 1 };
}

interface ApiSuccessEnvelope<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    [key: string]: unknown;
  };
}

interface ApiErrorEnvelope {
  success: false;
  message: string;
  errors?: { field: string; message: string }[];
  requestId?: string;
}

export type QueryValue = string | number | boolean | undefined | null;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  /** Serialized onto the URL as `?key=value`; `undefined`/`null`/`""` entries are dropped. */
  query?: Record<string, QueryValue>;
  /** JSON-serialized automatically; sets `Content-Type: application/json`. */
  body?: unknown;
  /** Forwarded to Next.js's extended `fetch` for RSC caching/revalidation. Ignored in the browser. */
  next?: { revalidate?: number | false; tags?: string[] };
}

function buildUrl(path: string, query?: ApiRequestOptions["query"]): string {
  const url = new URL(path.replace(/^\/+/, ""), `${API_BASE_URL}/`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/**
 * Single fetch wrapper for every ECIP endpoint. Unwraps the backend's
 * `{ success, message, data, meta }` envelope (API.md §7) and normalizes
 * every failure mode — network failure, non-2xx response, and an
 * unexpected body shape — into a single `ApiError` type so callers never
 * branch on raw `fetch` mechanics.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiSuccessEnvelope<T>> {
  const { query, body, headers, ...rest } = options;
  const url = buildUrl(path, query);

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") {
      throw cause;
    }
    throw ApiError.network();
  }

  if (response.status === 204) {
    return { success: true, message: "No content", data: undefined as T };
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const errPayload = payload as Partial<ApiErrorEnvelope> | null;
    throw ApiError.fromResponse(response.status, errPayload?.message ?? `Request failed with status ${response.status}`, {
      requestId: errPayload?.requestId,
      issues: errPayload?.errors,
    });
  }

  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    throw ApiError.unexpectedShape(response.status);
  }

  return payload as ApiSuccessEnvelope<T>;
}
