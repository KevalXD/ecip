/** Barrel export for the ECIP API client layer — see FrontendArchitecture.md §7. */
export { API_BASE_URL } from "./config";
export { ApiError, getErrorMessage } from "./errors";
export type { ApiErrorKind, ApiValidationIssue } from "./errors";
export { apiRequest } from "./http-client";
export type { ApiRequestOptions, PaginationMeta, ListResult } from "./http-client";
export { businessObjectsApi } from "./business-objects";
export type {
  ListBusinessObjectsParams,
  CreateBusinessObjectPayload,
  UpdateBusinessObjectPayload,
} from "./business-objects";
export { artifactsApi } from "./artifacts";
export type { ListArtifactsParams, CreateArtifactPayload, UpdateArtifactPayload } from "./artifacts";
