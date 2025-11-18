# Architecture Overview

## System Design

The Vision Roadmap Visualizer is built as a modern full-stack TypeScript application with a layered architecture designed for extensibility, testability, and integration into larger ecosystems.

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js App Router │ React Components │ Tailwind CSS       │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      API Layer (REST)                        │
│  /api/visions │ /api/phases │ /api/projects │ /api/milestones│
│              Validation (Zod) │ Error Handling               │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                     Domain/Business Logic                    │
│   Event Bus │ Metrics │ Logging │ Adapters (Notifications)  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Data Access Layer                         │
│              Prisma ORM │ PostgreSQL                         │
└─────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
vision-roadmap-visualizer/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API routes
│   │   │   ├── visions/          # Vision CRUD endpoints
│   │   │   ├── phases/           # Phase CRUD endpoints
│   │   │   ├── projects/         # Project CRUD endpoints
│   │   │   ├── milestones/       # Milestone endpoints
│   │   │   └── comments/         # Comment/collaboration endpoints
│   │   ├── visions/              # Vision pages
│   │   ├── timeline/             # Timeline visualization
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home page
│   │   └── globals.css           # Global styles
│   ├── components/               # React components
│   │   ├── TimelineView.tsx      # Timeline visualization
│   │   ├── VisionEditor.tsx      # Vision form
│   │   ├── PhaseEditor.tsx       # Phase form
│   │   └── ProjectEditor.tsx     # Project form
│   └── lib/                      # Shared utilities
│       ├── prisma.ts             # Prisma client
│       ├── validations.ts        # Zod schemas
│       ├── errors.ts             # Error handling
│       ├── logger.ts             # Logging (Pino)
│       ├── metrics.ts            # Metrics collection
│       ├── events.ts             # Domain event bus
│       └── adapters/             # Extension points
│           ├── notifications.ts  # Notification adapters
│           └── storage.ts        # Storage adapters
├── prisma/
│   ├── schema.prisma             # Database schema
│   ├── seed.ts                   # Basic seed data
│   └── seed-enhanced.ts          # Comprehensive seed data
├── __tests__/                    # Test suite
│   ├── api/                      # API tests
│   ├── integration/              # Integration tests
│   ├── components/               # Component tests
│   └── helpers/                  # Test utilities & factories
├── docs/                         # Documentation
│   ├── ARCHITECTURE.md           # This file
│   ├── DOMAIN_MODEL.md           # Domain concepts
│   ├── API_REFERENCE.md          # API documentation
│   └── INTEGRATION_RECIPES.md    # Integration guides
├── docker-compose.yml            # Docker orchestration
├── Dockerfile                    # App containerization
└── package.json                  # Dependencies & scripts
```

## Key Architectural Patterns

### 1. Layered Architecture

- **Presentation Layer**: Next.js pages and React components
- **API Layer**: RESTful endpoints with validation and error handling
- **Domain Layer**: Business logic, events, and adapters
- **Data Layer**: Prisma ORM with PostgreSQL

### 2. Validation Pipeline

Every API request flows through:
1. **Input Validation** (Zod schemas)
2. **Business Logic** (Domain services)
3. **Data Persistence** (Prisma)
4. **Response Formatting** (Standardized JSON)

### 3. Error Handling

Centralized error handling with typed error classes:
- `ValidationError` (400): Invalid input
- `NotFoundError` (404): Resource not found
- `ConflictError` (409): Duplicate or conflicting data
- `AppError` (custom): Application-specific errors

### 4. Event-Driven Architecture

Domain events enable loose coupling:
- `vision.created`, `project.status_changed`, etc.
- Event handlers for notifications, analytics, auditing
- Pluggable event subscribers

### 5. Adapter Pattern

Extension points for external integrations:
- **INotificationAdapter**: Email, Slack, webhooks
- **IStorageAdapter**: S3, Azure Blob, local FS
- **IAnalyticsAdapter** (future): BI tools, data warehouses
- **ICalendarAdapter** (future): Google Calendar, Outlook

## Data Flow

### Creating a Vision (Example)

```
1. User submits form
   │
2. POST /api/visions
   │
3. Zod validation (CreateVisionSchema)
   │
4. Prisma.visionStatement.create()
   │
5. Event: vision.created emitted
   │
6. Event handlers execute (notifications, audit log)
   │
7. Response: 201 Created with vision data
```

### Querying Timeline Data

```
1. User navigates to /visions/:id
   │
2. Server component fetches data
   │
3. Prisma query with nested includes
   │
4. Data passed to TimelineView component
   │
5. Client renders interactive timeline
```

## Extensibility Points

### Adding a New Entity

1. Update `prisma/schema.prisma` with new model
2. Create Zod validation schemas in `src/lib/validations.ts`
3. Create API routes in `src/app/api/{entity}/`
4. Add UI components in `src/components/`
5. Update seed data in `prisma/seed.ts`

### Adding a New Adapter

1. Define interface in `src/lib/adapters/{name}.ts`
2. Implement stub and production versions
3. Create global instance with getter/setter
4. Use in domain logic via `getAdapter()`

### Adding Event Handlers

```typescript
import { eventBus } from '@/lib/events'

eventBus.on('project.status_changed', async (event) => {
  // Custom logic here
  await sendNotification(event.payload)
})
```

## Performance Considerations

- **Database Indexes**: All foreign keys and frequently queried fields are indexed
- **Query Optimization**: Use Prisma's `include` judiciously to avoid N+1 queries
- **Caching**: Prisma connection pooling, future: Redis for API responses
- **Pagination**: Future enhancement for large datasets

## Security

- **Input Validation**: All inputs validated with Zod
- **SQL Injection**: Protected by Prisma's parameterized queries
- **XSS**: React's built-in escaping, Markdown rendered safely
- **CORS**: Configure in Next.js middleware (future)
- **Authentication**: Integration point for JWT/OAuth (future)

## Deployment Architecture

### Development
```
Docker Compose:
- PostgreSQL container
- App running locally (npm run dev)
```

### Production
```
Docker Compose:
- PostgreSQL container
- Next.js app container (standalone mode)
- Nginx reverse proxy (optional)
```

### Cloud Deployment
```
- App: Vercel / AWS ECS / GCP Cloud Run
- Database: AWS RDS / GCP Cloud SQL
- Storage: S3 / Azure Blob (via adapter)
- Monitoring: Datadog / New Relic (via metrics)
```

## Testing Strategy

- **Unit Tests**: Domain logic, utilities (Jest)
- **Integration Tests**: API endpoints with test database
- **Component Tests**: React components (React Testing Library)
- **E2E Tests**: Full user flows (future: Playwright)

## Monitoring & Observability

- **Logging**: Pino logger with structured JSON logs
- **Metrics**: In-memory metrics collector (production: Prometheus)
- **Tracing**: Future: OpenTelemetry integration
- **Error Tracking**: Future: Sentry integration

## Future Architecture Enhancements

1. **GraphQL API**: Alternative to REST for flexible querying
2. **Real-time Updates**: WebSocket support for live collaboration
3. **Caching Layer**: Redis for frequently accessed data
4. **Message Queue**: Bull/BullMQ for background jobs
5. **Multi-tenancy**: Organization/workspace isolation
6. **RBAC**: Fine-grained permissions system
7. **API Versioning**: Support multiple API versions
8. **Rate Limiting**: Prevent abuse
9. **Audit Trail**: Comprehensive change tracking
10. **Data Export**: Bulk export to CSV, Excel, PDF
