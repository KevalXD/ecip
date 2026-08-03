/**
 * Normalized error type for every API call made through `apiRequest`.
 * Components branch on `.kind` (not on HTTP status directly, not on
 * message text) so error UI stays stable if the backend's wording changes.
 */
export type ApiErrorKind = "network" | "validation" | "not_found" | "conflict" | "server" | "unknown";

export interface ApiValidationIssue {
  field: string;
  message: string;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly requestId?: string;
  readonly issues?: ApiValidationIssue[];

  constructor(
    message: string,
    kind: ApiErrorKind,
    status: number | null = null,
    options?: { requestId?: string; issues?: ApiValidationIssue[] }
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.requestId = options?.requestId;
    this.issues = options?.issues;
  }

  static network(message = "Can't reach the ECIP backend. Check your connection and try again."): ApiError {
    return new ApiError(message, "network");
  }

  static fromResponse(
    status: number,
    message: string,
    options?: { requestId?: string; issues?: ApiValidationIssue[] }
  ): ApiError {
    return new ApiError(message, kindForStatus(status), status, options);
  }

  static unexpectedShape(status: number | null): ApiError {
    return new ApiError("Received an unexpected response shape from the backend.", "unknown", status);
  }
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "validation";
  if (status >= 500) return "server";
  return "unknown";
}

/** User-facing message for any error a fetcher/hook might throw. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something unexpected went wrong.";
}
