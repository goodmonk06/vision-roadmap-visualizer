# API Reference

Complete reference for all API endpoints in the Vision Roadmap Visualizer.

## Base URL

```
http://localhost:3000/api
```

## Response Format

All responses follow this structure:

**Success (200-299):**
```json
{
  "id": "cuid",
  "field": "value",
  ...
}
```

**Error (400-599):**
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": [...]  // Optional validation details
}
```

## Visions

### List Visions
```http
GET /api/visions?communityId=community-001
```

**Query Parameters:**
- `communityId` (optional): Filter by community

**Response:** Array of vision objects with nested phases and projects

### Create Vision
```http
POST /api/visions
Content-Type: application/json

{
  "communityId": "community-001",
  "horizonYear": 2030,
  "title": "My Vision",
  "descriptionMarkdown": "# Description"
}
```

**Validation:**
- `communityId`: Required, non-empty string
- `horizonYear`: Required, integer 2020-2100
- `title`: Required, 1-200 characters
- `descriptionMarkdown`: Required, non-empty string

### Get Vision
```http
GET /api/visions/:id
```

### Update Vision
```http
PATCH /api/visions/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "horizonYear": 2035
}
```

### Delete Vision
```http
DELETE /api/visions/:id
```

## Phases

### Create Phase
```http
POST /api/phases
Content-Type: application/json

{
  "visionId": "vision-id",
  "name": "Phase 1",
  "horizonStart": 2025,
  "horizonEnd": 2027,
  "narrativeMarkdown": "## Narrative",
  "orderIndex": 1
}
```

**Validation:**
- `horizonEnd` must be > `horizonStart`
- `orderIndex` auto-assigned if not provided

### Get Phase
```http
GET /api/phases/:id
```

### Update Phase
```http
PATCH /api/phases/:id
```

### Delete Phase
```http
DELETE /api/phases/:id
```

## Projects

### Create Project
```http
POST /api/projects
Content-Type: application/json

{
  "phaseId": "phase-id",
  "name": "Project Name",
  "descriptionMarkdown": "Description",
  "status": "IDEA",
  "priority": "HIGH",
  "ownerRef": "user-id",
  "metaJson": {
    "budget": 100000,
    "tags": ["important"]
  }
}
```

**Status Values:** IDEA, PLANNED, IN_PROGRESS, DONE, CANCELLED
**Priority Values:** LOW, MEDIUM, HIGH, CRITICAL

### Get Project
```http
GET /api/projects/:id
```

### Update Project
```http
PATCH /api/projects/:id
```

### Delete Project
```http
DELETE /api/projects/:id
```

## Milestones

### List Milestones
```http
GET /api/milestones?visionId=xxx&status=PENDING
```

**Query Parameters:**
- `visionId`, `phaseId`, `projectId`: Filter by parent
- `status`: Filter by status (PENDING, IN_PROGRESS, COMPLETED, MISSED)

### Create Milestone
```http
POST /api/milestones
Content-Type: application/json

{
  "projectId": "project-id",
  "title": "Milestone Title",
  "targetDate": "2025-12-31T00:00:00Z",
  "successCriteria": ["Criteria 1", "Criteria 2"]
}
```

### Get Milestone
```http
GET /api/milestones/:id
```

### Update Milestone
```http
PATCH /api/milestones/:id
Content-Type: application/json

{
  "status": "COMPLETED",
  "completedAt": "2025-12-15T10:30:00Z"
}
```

### Delete Milestone
```http
DELETE /api/milestones/:id
```

## Comments

### List Comments
```http
GET /api/comments?projectId=xxx
```

**Query Parameters:**
- `visionId`, `phaseId`, `projectId`, `milestoneId`: Filter by entity

**Response:** Top-level comments with nested replies

### Create Comment
```http
POST /api/comments
Content-Type: application/json

{
  "projectId": "project-id",
  "authorRef": "user@example.com",
  "contentMarkdown": "Comment text with @mention",
  "mentions": ["user@example.com"]
}
```

### Create Reply
```http
POST /api/comments
Content-Type: application/json

{
  "parentCommentId": "comment-id",
  "authorRef": "user@example.com",
  "contentMarkdown": "Reply text"
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `NOT_FOUND` | 404 | Resource not found |
| `DUPLICATE_ERROR` | 409 | Unique constraint violation |
| `INTERNAL_ERROR` | 500 | Server error |

## Rate Limiting

Currently no rate limiting. Production deployments should implement rate limiting at the API gateway level.

## Authentication

The current implementation does not include authentication. Integrate with your auth provider (JWT, OAuth, etc.) by:

1. Adding middleware in `src/middleware.ts`
2. Extracting `userId` from tokens
3. Using `userId` instead of `ownerRef`/`authorRef`

## Webhooks (Future)

Planned webhook support for:
- Vision status changes
- Project completions
- Milestone reached
- Comment mentions
