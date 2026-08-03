/**
 * Base URL of the ECIP Express backend (see `backend/src/server.ts`).
 *
 * Uses `NEXT_PUBLIC_` so the same value is available both in Server
 * Components (dashboard, business object detail) and in Client Components
 * that fetch directly (the explorer hooks) — the backend has no auth/
 * session boundary yet (API.md §25), so there's no sensitive value to hide
 * from the browser bundle.
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  ""
);
