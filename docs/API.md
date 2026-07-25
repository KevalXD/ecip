# Enterprise Context Intelligence Platform (ECIP)

# API Specification

**Version:** 2.0

**Status:** Current (HackVerse MVP)

**Last Updated:** July 2026

---

# 1. Purpose

The Enterprise Context Intelligence Platform (ECIP) provides a RESTful API for managing enterprise knowledge, ingesting business artifacts, processing organizational context, and exposing AI-powered insights.

This specification defines the current API implementation together with planned production capabilities.

---

# 2. Technology Stack

Backend

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- PostgreSQL
- Zod Validation

Architecture

- Repository Pattern
- Service Layer
- Controller Layer
- Middleware Pipeline

---

# 3. Current Implementation

Implemented

- Health API
- Business Object CRUD
- Artifact CRUD
- Repository-Service-Controller architecture
- Prisma integration
- Zod request validation
- Structured error handling
- Structured logging
- Security middleware

Planned

- Authentication
- Authorization
- AI Pipeline
- Entity Extraction
- Relationship Discovery
- Timeline Generation
- Recommendation Engine
- Search Engine
- File Upload
- Notifications

---

# 4. Base URL

Development

http://localhost:5000

Future Production

https://api.ecip.ai/v1

---

# 5. API Principles

The ECIP API follows these design principles.

- Resource-Oriented
- Stateless
- Predictable Responses
- Strong Validation
- Standardized Error Handling
- Extensible Architecture
- RESTful Naming

---

# 6. Request Format

Content-Type

application/json

Example

{
    "name": "Vendor Contract",
    "description": "Annual procurement contract."
}

---

# 7. Standard Response

Every successful endpoint returns

{
    "success": true,
    "message": "Operation completed successfully.",
    "data": {},
    "meta": {}
}

---

# 8. Standard Error Response

{
    "success": false,
    "message": "Validation failed.",
    "errors": [
        {
            "field": "name",
            "message": "Name is required."
        }
    ],
    "requestId": "request-id"
}

---

# 9. Status Codes

200 OK

201 Created

204 Deleted

400 Validation Error

401 Unauthorized (Future)

403 Forbidden (Future)

404 Not Found

409 Conflict

422 Unprocessable Entity

500 Internal Server Error

---

# 10. Request Lifecycle

Client

↓

Express

↓

Middleware

↓

Validation

↓

Controller

↓

Service

↓

Repository

↓

Prisma

↓

PostgreSQL

---

# 11. Health Endpoint

GET /health

Purpose

Verifies backend availability.

Example Response

{
    "success": true,
    "message": "Backend is healthy.",
    "data": {
        "status": "ok"
    }
}

---

# 12. Versioning

Current MVP

No API version prefix.

Future Production

/api/v1/

Example

GET /api/v1/business-objects

---

# 13. Authentication

Current MVP

None.

Production

JWT

Refresh Tokens

RBAC

Secure Cookies

Audit Logging

---

# 14. Security

Implemented

Helmet

Compression

CORS

Validation

Centralized Errors

Planned

Rate Limiting

OAuth

API Keys

Secrets Management

CSRF Protection

---

# 15. Next Sections

The following endpoints are documented in Part 2.

- Business Object API
- Artifact API
- Validation Rules
- CRUD Examples
- Error Cases

---

# 16. Business Object API

Business Objects are the central entities within ECIP.

They represent important enterprise concepts such as:

- Projects
- Clients
- Vendors
- Employees
- Departments
- Products
- Contracts

Artifacts, entities, timelines, and AI insights are all associated with Business Objects.

---

## Business Object Model

| Field | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | Yes | Primary key |
| name | String | Yes | Display name |
| description | String | No | Human-readable description |
| type | Enum | Yes | Business object category |
| status | Enum | Yes | Current lifecycle state |
| confidence | Float | No | AI confidence score |
| createdAt | DateTime | Yes | Creation timestamp |
| updatedAt | DateTime | Yes | Last modification timestamp |

---

## Supported Types

Current implementation supports:

- PROJECT
- CLIENT
- VENDOR
- EMPLOYEE
- PRODUCT
- CONTRACT
- OTHER

Future releases may introduce custom organization-defined types.

---

## Supported Status Values

- ACTIVE
- INACTIVE
- ARCHIVED

---

# GET /business-objects

Returns every Business Object.

## Example Request

GET /business-objects

---

## Success Response

HTTP 200

```json
{
  "success": true,
  "message": "Business Objects retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "name": "Apollo Project",
      "type": "PROJECT",
      "status": "ACTIVE"
    }
  ]
}
```

---

# GET /business-objects/:id

Returns one Business Object.

## Success Response

```json
{
  "success": true,
  "message": "Business Object retrieved successfully.",
  "data": {
    "id": "uuid",
    "name": "Apollo Project",
    "description": "AI Platform",
    "type": "PROJECT",
    "status": "ACTIVE",
    "confidence": 0.94,
    "artifacts": []
  }
}
```

---

## Error

404

```json
{
  "success": false,
  "message": "Business Object not found."
}
```

---

# POST /business-objects

Creates a new Business Object.

## Request

```json
{
  "name": "Apollo Project",
  "description": "Internal AI platform",
  "type": "PROJECT"
}
```

---

## Validation Rules

name

- Required
- 3–100 characters

description

- Optional
- Maximum 1000 characters

type

Must be one of

- PROJECT
- CLIENT
- PRODUCT
- EMPLOYEE
- CONTRACT
- VENDOR
- OTHER

---

## Success

HTTP 201

```json
{
  "success": true,
  "message": "Business Object created successfully.",
  "data": {
    "id": "uuid",
    "name": "Apollo Project"
  }
}
```

---

# PUT /business-objects/:id

Updates an existing Business Object.

Only supplied fields are modified.

Example

```json
{
  "description": "Updated description",
  "status": "ACTIVE"
}
```

---

## Success

HTTP 200

```json
{
  "success": true,
  "message": "Business Object updated successfully."
}
```

---

# DELETE /business-objects/:id

Deletes a Business Object.

Future production versions may implement soft deletes.

---

## Success

HTTP 204

No response body.

---

# Common Validation Errors

Duplicate name

```json
{
  "success": false,
  "message": "Business Object already exists."
}
```

---

Missing field

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "name",
      "message": "Required"
    }
  ]
}
```

---

Invalid UUID

```json
{
  "success": false,
  "message": "Invalid Business Object ID."
}
```

---

# Repository Flow

```
Controller
      │
      ▼
Service
      │
      ▼
Repository
      │
      ▼
Prisma
      │
      ▼
PostgreSQL
```

The Service layer contains all business logic.

Repositories never contain validation logic.

Controllers never communicate directly with Prisma.

---

# 17. Artifact API

Artifacts represent the raw information ingested into ECIP.

Examples include:

- PDF documents
- Word documents
- Emails
- Meeting notes
- Chat conversations
- Images
- Spreadsheets
- Presentations
- Markdown files
- Plain text files

Each Artifact belongs to one Business Object and serves as the source of knowledge extracted by the AI pipeline.

---

# Artifact Model

| Field | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | Yes | Primary Key |
| businessObjectId | UUID | Yes | Parent Business Object |
| title | String | Yes | Human-readable name |
| source | Enum | Yes | Artifact origin |
| fileName | String | No | Original filename |
| mimeType | String | No | MIME content type |
| size | Integer | No | File size in bytes |
| processingStatus | Enum | Yes | AI processing status |
| createdAt | DateTime | Yes | Creation timestamp |
| updatedAt | DateTime | Yes | Last update timestamp |

---

# Supported Sources

Current

- MANUAL
- EMAIL
- DOCUMENT
- CHAT
- MEETING
- API

Future

- GOOGLE_DRIVE
- SHAREPOINT
- SLACK
- MICROSOFT_TEAMS
- NOTION
- CONFLUENCE
- JIRA
- GITHUB

---

# Processing Status

Current

- PENDING
- PROCESSING
- COMPLETED
- FAILED

Future

- INDEXED
- ARCHIVED

---

# GET /artifacts

Returns every artifact.

Example

GET /artifacts

---

## Success Response

HTTP 200

```json
{
  "success": true,
  "message": "Artifacts retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "title": "Project Proposal",
      "processingStatus": "COMPLETED"
    }
  ]
}
```

---

# GET /artifacts/:id

Returns a single Artifact.

Example Response

```json
{
  "success": true,
  "message": "Artifact retrieved successfully.",
  "data": {
    "id": "uuid",
    "businessObjectId": "uuid",
    "title": "Project Proposal",
    "processingStatus": "COMPLETED"
  }
}
```

---

# POST /artifacts

Creates a new Artifact.

Current MVP

Metadata only.

Actual binary upload will be implemented in a later sprint.

---

## Example Request

```json
{
  "businessObjectId": "uuid",
  "title": "Project Proposal",
  "source": "DOCUMENT"
}
```

---

## Validation Rules

businessObjectId

- Required
- Valid UUID

title

- Required
- Maximum 255 characters

source

Must be one of

- DOCUMENT
- EMAIL
- CHAT
- MANUAL
- API
- MEETING

---

## Success Response

HTTP 201

```json
{
  "success": true,
  "message": "Artifact created successfully.",
  "data": {
    "id": "uuid",
    "title": "Project Proposal"
  }
}
```

---

# PUT /artifacts/:id

Updates Artifact metadata.

Example

```json
{
  "title": "Updated Proposal",
  "processingStatus": "PROCESSING"
}
```

---

## Success

HTTP 200

```json
{
  "success": true,
  "message": "Artifact updated successfully."
}
```

---

# DELETE /artifacts/:id

Deletes an Artifact.

Future versions may archive artifacts instead of permanently deleting them.

---

## Success

HTTP 204

No response body.

---

# Artifact Lifecycle

```
Created
   │
   ▼
Pending
   │
   ▼
Processing
   │
   ▼
Completed
```

Failure path

```
Processing
      │
      ▼
Failed
```

---

# AI Processing Pipeline (Planned)

Future versions of ECIP will automatically process uploaded artifacts through an AI pipeline:

```
Upload
   │
   ▼
Text Extraction
   │
   ▼
Entity Detection
   │
   ▼
Relationship Discovery
   │
   ▼
Timeline Construction
   │
   ▼
Conflict Detection
   │
   ▼
Recommendation Engine
   │
   ▼
Knowledge Graph Update
```

This pipeline is intentionally separated from CRUD operations to ensure scalability and asynchronous processing.

---

# Relationship with Business Objects

```
Business Object
       │
       ├──────── Artifact
       ├──────── Artifact
       ├──────── Artifact
       └──────── Artifact
```

A single Business Object can own multiple Artifacts, while each Artifact belongs to exactly one Business Object.

---

# Future File Upload API

The following endpoints are planned for future implementation:

| Endpoint | Purpose |
|----------|---------|
| POST /artifacts/upload | Upload a file |
| GET /artifacts/:id/download | Download original file |
| POST /artifacts/:id/reprocess | Trigger AI reprocessing |
| GET /artifacts/:id/status | Check processing status |

These endpoints are not part of the current MVP.

---

# 18. Entity API (Planned)

Entities are structured pieces of knowledge extracted from Artifacts by the AI pipeline.

Examples include:

- People
- Companies
- Departments
- Projects
- Products
- Locations
- Dates
- Technologies
- Documents

Entities form the foundation of ECIP's knowledge graph.

---

## Entity Model

| Field | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| artifactId | UUID | Source Artifact |
| businessObjectId | UUID | Parent Business Object |
| type | Enum | Entity category |
| value | String | Extracted text |
| confidence | Float | AI confidence score |
| createdAt | DateTime | Creation timestamp |

---

## Supported Entity Types

Current Design

- PERSON
- ORGANIZATION
- PROJECT
- PRODUCT
- LOCATION
- DOCUMENT
- DATE
- EMAIL
- PHONE
- TECHNOLOGY
- OTHER

Future versions may support custom entity types.

---

## Planned Endpoints

GET /entities

GET /entities/:id

GET /business-objects/:id/entities

POST /entities/reprocess

DELETE /entities/:id

---

# 19. Relationship API (Planned)

Relationships connect two Entities and describe how they interact.

Example

```
John Smith

works_on

Apollo Project
```

---

## Relationship Model

| Field | Type |
|--------|------|
| id | UUID |
| sourceEntityId | UUID |
| targetEntityId | UUID |
| relationshipType | Enum |
| confidence | Float |
| evidenceArtifactId | UUID |

---

## Relationship Types

- WORKS_ON
- REPORTS_TO
- BELONGS_TO
- CREATED
- OWNS
- REFERENCES
- DEPENDS_ON
- RELATED_TO

---

## Planned Endpoints

GET /relationships

GET /entities/:id/relationships

POST /relationships/rebuild

---

# 20. Timeline API (Planned)

The Timeline API organizes enterprise events into chronological order.

Example events

- Email received
- Meeting held
- Contract signed
- Project started
- Requirement changed
- Design reviewed
- Document uploaded

---

## Timeline Event Model

| Field | Type |
|--------|------|
| id | UUID |
| businessObjectId | UUID |
| timestamp | DateTime |
| title | String |
| description | String |
| sourceArtifactId | UUID |

---

## Planned Endpoints

GET /timeline

GET /business-objects/:id/timeline

POST /timeline/rebuild

---

# 21. Conflict API (Planned)

The Conflict Engine identifies contradictory enterprise information.

Examples

Project deadline differs across documents.

Budget values conflict.

Employee assigned to overlapping projects.

Requirements changed without approval.

---

## Conflict Model

| Field | Type |
|--------|------|
| id | UUID |
| businessObjectId | UUID |
| severity | Enum |
| description | String |
| status | Enum |
| detectedAt | DateTime |

---

## Severity Levels

LOW

MEDIUM

HIGH

CRITICAL

---

## Planned Endpoints

GET /conflicts

GET /business-objects/:id/conflicts

POST /conflicts/recheck

---

# 22. Recommendation API (Planned)

Recommendations are AI-generated suggestions based on enterprise knowledge.

Examples

- Merge duplicate projects
- Resolve conflicting deadlines
- Review missing approvals
- Archive obsolete documents
- Contact project owner
- Update documentation

---

## Recommendation Model

| Field | Type |
|--------|------|
| id | UUID |
| businessObjectId | UUID |
| title | String |
| description | String |
| priority | Enum |
| confidence | Float |

---

## Priority Levels

LOW

MEDIUM

HIGH

CRITICAL

---

## Planned Endpoints

GET /recommendations

GET /business-objects/:id/recommendations

POST /recommendations/generate

POST /recommendations/:id/dismiss

---

# 23. Knowledge Graph

The Knowledge Graph connects every component of ECIP into a unified enterprise model.

```
Business Object
      │
      ├──────── Artifact
      │             │
      │             ▼
      │         AI Extraction
      │             │
      ▼             ▼
   Entities ───────────────┐
      │                    │
      ▼                    ▼
Relationships        Timeline Events
      │                    │
      └────────────┬───────┘
                   ▼
             Conflict Engine
                   │
                   ▼
          Recommendation Engine
```

The graph enables semantic search, enterprise intelligence, and AI-assisted decision support.

---

# 24. Processing Workflow

The long-term processing workflow for ECIP is:

```
Business Object Created
          │
          ▼
Artifact Added
          │
          ▼
File Processing
          │
          ▼
Text Extraction
          │
          ▼
Entity Recognition
          │
          ▼
Relationship Discovery
          │
          ▼
Timeline Generation
          │
          ▼
Conflict Analysis
          │
          ▼
Recommendation Generation
          │
          ▼
Knowledge Graph Updated
```

This workflow represents the target architecture for future development and is intentionally decoupled from CRUD operations to support asynchronous processing and horizontal scalability.

---

# 25. Authentication & Authorization

## Current Status

**HackVerse MVP**

Authentication and authorization are intentionally omitted to maximize development velocity and simplify frontend integration during the prototype phase.

---

## Planned Production

ECIP will implement:

- JWT Access Tokens
- Refresh Tokens
- Role-Based Access Control (RBAC)
- Secure HTTP-only Cookies
- Password Hashing
- Session Management
- Audit Logging

---

## User Roles

| Role | Permissions |
|-------|-------------|
| Administrator | Full system access |
| Manager | Manage business objects and artifacts |
| Analyst | View knowledge graph and recommendations |
| Viewer | Read-only access |

---

# 26. Pagination

Endpoints returning collections should support pagination.

Example

```
GET /business-objects?page=1&limit=20
```

Response

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 135,
    "pages": 7
  }
}
```

Current MVP may return all records without pagination. Pagination will be introduced as dataset sizes increase.

---

# 27. Filtering

Supported query parameters (planned):

```
GET /business-objects?status=ACTIVE

GET /artifacts?source=DOCUMENT

GET /entities?type=PERSON
```

Multiple filters

```
GET /business-objects?type=PROJECT&status=ACTIVE
```

---

# 28. Sorting

Planned syntax

```
GET /business-objects?sort=name

GET /artifacts?sort=createdAt

GET /timeline?sort=timestamp
```

Descending

```
GET /timeline?sort=-timestamp
```

---

# 29. Search

Future semantic search endpoint

```
GET /search?q=apollo
```

Possible response

```json
{
  "success": true,
  "data": {
    "businessObjects": [],
    "artifacts": [],
    "entities": []
  }
}
```

Future versions will combine keyword search with AI-powered semantic retrieval.

---

# 30. Rate Limiting

Current MVP

Not implemented.

Production target

- 100 requests/minute per authenticated user
- Burst protection
- Configurable limits
- IP-based throttling for anonymous traffic

Example

```
HTTP 429 Too Many Requests
```

---

# 31. Error Codes

| Code | Description |
|------|-------------|
| VALIDATION_ERROR | Request validation failed |
| NOT_FOUND | Requested resource does not exist |
| DUPLICATE_RESOURCE | Resource already exists |
| DATABASE_ERROR | Database operation failed |
| INTERNAL_ERROR | Unexpected server error |
| UNAUTHORIZED | Authentication required |
| FORBIDDEN | Insufficient permissions |

Applications should rely on these error codes rather than parsing human-readable messages.

---

# 32. Logging

Implemented

- Structured logging
- Request IDs
- Error logging
- Startup logs

Planned

- Audit logging
- User activity logs
- AI pipeline logs
- Performance metrics

---

# 33. Observability

Production deployments should expose:

- Health checks
- Readiness checks
- Request latency
- Error rates
- Database latency
- Queue metrics
- AI processing metrics

These metrics enable operational monitoring and troubleshooting.

---

# 34. API Best Practices

Clients should:

- Validate user input before sending requests.
- Handle standard HTTP status codes.
- Retry only idempotent operations when appropriate.
- Respect future rate limits.
- Avoid depending on response field ordering.
- Preserve request IDs for support and debugging.

---

# 35. Deprecation Policy

Future API changes will follow these rules:

1. New functionality will be additive where possible.
2. Breaking changes require a new API version.
3. Deprecated endpoints will remain available for a transition period.
4. Deprecation notices will be documented in release notes.

---

# 36. Roadmap

## Phase 1 — Backend Foundation ✅

- Express
- Prisma
- PostgreSQL
- Repository-Service-Controller
- Validation
- Logging
- Error handling
- Business Object CRUD
- Artifact CRUD

---

## Phase 2 — AI Processing

- File upload
- Text extraction
- Entity extraction
- Relationship discovery
- Timeline generation

---

## Phase 3 — Enterprise Intelligence

- Conflict detection
- Recommendation engine
- Knowledge graph
- Semantic search

---

## Phase 4 — Enterprise Platform

- Authentication
- RBAC
- Connectors
- Background workers
- Notifications
- Analytics
- Dashboards

---

# 37. Changelog

## Version 2.0 (Current)

- Standardized response format
- Standardized error format
- Business Object API
- Artifact API
- Planned Knowledge APIs
- Authentication roadmap
- Pagination strategy
- Search conventions
- Error code reference
- Roadmap alignment
- Architecture consistency

---

# 38. Conclusion

The ECIP API is designed to provide a stable and extensible interface for enterprise knowledge management.

The current HackVerse MVP focuses on establishing a reliable backend foundation through standardized CRUD operations, validation, and architectural consistency. Future iterations will extend this foundation with AI-powered ingestion, knowledge graph construction, semantic search, conflict analysis, and recommendation capabilities while preserving API consistency and backward compatibility.

This document serves as the authoritative reference for backend, frontend, AI pipeline, and integration development.