# ECIP — API Integration Guide

> Version: 1.0
> Status: Active
> Last Updated: July 2026

---

# Purpose

This document defines how the frontend and backend communicate within ECIP.

It establishes consistent API integration patterns, response formats, error handling, validation strategy, and frontend consumption rules.

This document is intentionally different from `API.md`, which documents endpoints and request/response details.

---

# Integration Philosophy

The frontend should never need to know implementation details of the backend.

Communication occurs through a stable contract.

```
UI

↓

Service Layer

↓

HTTP Client

↓

Backend API

↓

Business Logic

↓

Database
```

The UI should never communicate directly with API endpoints.

---

# Communication Principles

All requests should be:

- Predictable
- Typed
- Validated
- Traceable
- Recoverable

Every response should follow the same structure.

---

# Standard Response Format

Successful responses should follow a consistent structure.

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {},
  "meta": {}
}
```

---

# Error Response Format

Errors should follow a standardized structure.

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [],
  "requestId": "req_xxxxx"
}
```

The frontend should rely on `success` rather than HTTP status codes alone.

---

# HTTP Status Guidelines

| Status | Meaning |
|---------|----------|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful with no content |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Validation failed |
| 500 | Internal server error |

---

# Validation Strategy

Validation occurs at two levels.

## Client

Purpose:

- Improve user experience
- Reduce unnecessary requests

Examples:

- Required fields
- Format validation
- Character limits

---

## Server

Purpose:

- Ensure data integrity
- Protect business rules

The backend remains the ultimate source of validation.

---

# Service Layer Responsibilities

Every feature owns its own service module.

Responsibilities include:

- API calls
- Request formatting
- Response mapping
- Error normalization
- Retry logic

Service modules should never manipulate UI state.

---

# Error Handling Strategy

Errors are categorized into:

- Network
- Authentication
- Authorization
- Validation
- Server
- Unknown

The UI should present actionable messages rather than raw server errors.

---

# Loading Strategy

Every request should support:

- Initial loading
- Background refresh
- Retry
- Cancellation
- Timeout handling

Users should always receive visual feedback while requests are in progress.

---

# Retry Policy

Automatic retries should only occur for transient failures such as:

- Network interruptions
- Temporary server errors

Validation or authorization failures should never be retried automatically.

---

# Caching Principles

Server state should be cached where appropriate to reduce unnecessary requests.

Cache invalidation should occur after successful mutations affecting displayed data.

---

# Authentication

Authentication is handled centrally.

The frontend should never manually attach credentials outside the configured HTTP client.

Protected routes should redirect users appropriately when authentication fails.

---

# Request Lifecycle

Every request follows the same lifecycle.

```
User Action

↓

Validation

↓

API Request

↓

Loading State

↓

Response

↓

UI Update
```

---

# Logging

Development:

- Verbose request logging
- Response inspection
- Timing information

Production:

- Errors only
- Sensitive data excluded

---

# Mocking

Frontend development should support mocked responses when backend functionality is unavailable.

Mock data should mirror production API contracts to minimize future changes.

---

# Offline Behavior

When connectivity is unavailable:

- Explain the issue clearly
- Preserve user input
- Retry when appropriate
- Avoid silent failures

---

# Security Considerations

The frontend must never:

- expose secrets
- trust client-side validation
- store sensitive information insecurely

Security remains primarily enforced by the backend.

---

# Integration Checklist

Every new API integration should verify:

- Typed request models
- Typed response models
- Validation
- Loading state
- Error handling
- Empty state
- Retry behavior
- Accessibility
- Logging

Consistency is more valuable than optimization.