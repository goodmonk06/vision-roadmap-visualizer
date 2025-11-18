# Vision Roadmap Visualizer

**A comprehensive platform for capturing, managing, and visualizing long-term strategic visions with phases, projects, and milestones.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.0-black)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)](https://www.postgresql.org/)

---

## Overview

The **Vision Roadmap Visualizer** transforms abstract multi-year goals into concrete, actionable roadmaps. It enables communities, organizations, and teams to collaboratively plan 3-year, 5-year, or 10-year transformation journeys with clearly defined phases, projects, and milestones.

**Key Use Cases:**
- Smart city transformation initiatives
- Digital transformation programs
- Product multi-year roadmaps
- Community development plans
- Strategic planning for non-profits

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) with React 19
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL 16 with Prisma ORM
- **Styling:** Tailwind CSS
- **Validation:** Zod
- **Logging:** Pino
- **Testing:** Jest + React Testing Library
- **Containerization:** Docker + Docker Compose

---

## Domain Model

### Core Entities

**VisionStatement** → **VisionPhase** → **VisionProject** → **VisionMilestone**

#### VisionStatement
Long-term community/organizational visions (3-10 years).

- Fields: `title`, `horizonYear`, `descriptionMarkdown`, `status`, `visibility`
- Enhanced: `tags`, `attachmentUrls`, `archivedAt`
- Relations: phases, milestones, comments, stakeholders, activity logs

#### VisionPhase
Time-bound strategic phases within a vision.

- Fields: `name`, `horizonStart`, `horizonEnd`, `narrativeMarkdown`, `orderIndex`
- Enhanced: `confidence`, `assumptions`, `risks`
- Relations: projects, milestones, comments

#### VisionProject
Concrete projects with status tracking.

- Fields: `name`, `descriptionMarkdown`, `status`, `priority`, `ownerRef`
- Enhanced: `estimatedEffort`, `actualEffort`, `dependencies`, `tags`, `startDate`, `endDate`
- Status: IDEA → PLANNED → IN_PROGRESS → DONE → CANCELLED
- Priority: LOW, MEDIUM, HIGH, CRITICAL

#### VisionMilestone (NEW)
Key milestones within visions, phases, or projects.

- Fields: `title`, `targetDate`, `completedAt`, `status`, `successCriteria`
- Flexible attachment to vision, phase, or project

#### VisionComment (NEW)
Collaboration and discussions on any entity.

- Fields: `authorRef`, `contentMarkdown`, `mentions`
- Supports threaded comments via `parentCommentId`

#### VisionTemplate (NEW)
Reusable templates for common vision patterns.

- Fields: `name`, `category`, `templateData`, `isPublic`, `usageCount`

#### Additional Entities
- `VisionTag`: Flexible tagging system
- `VisionStakeholder`: People/teams involved in visions
- `VisionActivityLog`: Complete audit trail

### Entity Relationships

```
VisionStatement (1) ──< (N) VisionPhase
VisionPhase (1) ──< (N) VisionProject
VisionProject (1) ──< (N) VisionMilestone

VisionStatement (1) ──< (N) VisionMilestone (can also attach directly)
VisionPhase (1) ──< (N) VisionMilestone

All entities ──< (N) VisionComment
VisionStatement ──< (N) VisionStakeholder
All entities ──< (N) VisionActivityLog
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm/yarn/pnpm
- **Docker** and Docker Compose (for database)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vision-roadmap-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env if needed (default values work for local development)
   ```

4. **Start PostgreSQL with Docker**
   ```bash
   npm run docker:up
   ```

5. **Initialize the database**
   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed with sample data
   npm run db:seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Using Docker Compose (Full Stack)

Run both the database and application in containers:

```bash
# Build and start all services
npm run docker:build
docker-compose up

# Access at http://localhost:3000
```

---

## Example Flow: Creating a 10-Year Roadmap

### 1. Create a Vision Statement

**Via UI:**
- Navigate to `/visions/new`
- Fill in: Title, Horizon Year, Description (Markdown supported)
- Click "Save Vision"

**Via API:**
```bash
curl -X POST http://localhost:3000/api/visions \
  -H "Content-Type: application/json" \
  -d '{
    "communityId": "my-community",
    "horizonYear": 2035,
    "title": "Smart City Initiative",
    "descriptionMarkdown": "# Our 10-year vision for sustainable urban development"
  }'
```

### 2. Add Phases

Create strategic phases that span your vision timeline:

```bash
curl -X POST http://localhost:3000/api/phases \
  -H "Content-Type: application/json" \
  -d '{
    "visionId": "<vision-id>",
    "name": "Foundation Phase",
    "horizonStart": 2025,
    "horizonEnd": 2027,
    "narrativeMarkdown": "## Foundation Phase\\nEstablish core infrastructure",
    "orderIndex": 1
  }'
```

### 3. Add Projects

Add concrete projects to each phase:

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "phaseId": "<phase-id>",
    "name": "Smart City Platform",
    "descriptionMarkdown": "Build core IoT platform",
    "status": "PLANNED",
    "priority": "CRITICAL",
    "estimatedEffort": 180,
    "metaJson": {"budget": 2500000}
  }'
```

### 4. Add Milestones

Define key milestones for tracking:

```bash
curl -X POST http://localhost:3000/api/milestones \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "<project-id>",
    "title": "Platform MVP Launch",
    "targetDate": "2026-06-30T00:00:00Z",
    "successCriteria": ["API response < 200ms", "99.9% uptime"]
  }'
```

### 5. Collaborate with Comments

```bash
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "<project-id>",
    "authorRef": "jane@example.com",
    "contentMarkdown": "Great progress! @john.smith can you review the architecture?",
    "mentions": ["john.smith@example.com"]
  }'
```

### 6. View Timeline

Navigate to `/visions/<vision-id>` to see an interactive timeline visualization with swimlanes showing all phases and projects.

---

## API Reference

All API endpoints are documented in [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md).

**Base URL:** `http://localhost:3000/api`

**Main Endpoints:**
- `GET/POST /api/visions` - List/create visions
- `GET/PATCH/DELETE /api/visions/:id` - Manage specific vision
- `POST /api/phases` - Create phases
- `GET/PATCH/DELETE /api/phases/:id` - Manage phases
- `POST /api/projects` - Create projects
- `GET/PATCH/DELETE /api/projects/:id` - Manage projects
- `GET/POST /api/milestones` - List/create milestones
- `GET/PATCH/DELETE /api/milestones/:id` - Manage milestones
- `GET/POST /api/comments` - List/create comments

**Features:**
- ✅ Zod validation on all inputs
- ✅ Structured error responses
- ✅ Nested includes for related data
- ✅ Filtering by parent entities
- ✅ Logging and metrics

---

## Architecture

The system follows a layered architecture with clear separation of concerns. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for details.

**Key Layers:**
1. **Presentation:** Next.js pages and React components
2. **API:** RESTful endpoints with validation
3. **Domain:** Business logic, events, adapters
4. **Data:** Prisma ORM + PostgreSQL

**Extension Points:**
- **INotificationAdapter**: Email, Slack, webhooks
- **IStorageAdapter**: S3, Azure Blob, local FS
- **Event Bus**: Subscribe to domain events (`vision.created`, `project.status_changed`, etc.)

---

## Development Scripts

```bash
# Development
npm run dev              # Start Next.js dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run typecheck        # TypeScript type checking
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting

# Database
npm run docker:up        # Start PostgreSQL container
npm run docker:down      # Stop PostgreSQL container
npm run docker:build     # Build app Docker image
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Create migration (production)
npm run db:seed          # Seed database with sample data
npm run db:studio        # Open Prisma Studio (GUI)
npm run db:reset         # Reset database

# Testing
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

---

## Testing

The project includes comprehensive tests:

- **Unit Tests:** Domain logic and utilities
- **Integration Tests:** Full API flows with test database
- **Component Tests:** React component rendering

**Test Factories:**
```typescript
import { createVision, createPhase, createProject } from '__tests__/helpers/factories'

const vision = await createVision({ title: 'Test Vision' })
const phase = await createPhase(vision.id)
const project = await createProject(phase.id, { status: 'IN_PROGRESS' })
```

**Run tests:**
```bash
npm test
```

---

## Seed Data

The project includes two seed scripts:

1. **Basic Seed** (`npm run db:seed`): Core data for quick start
2. **Enhanced Seed** (`prisma/seed-enhanced.ts`): Comprehensive multi-scenario data

**Enhanced seed includes:**
- 2 complete visions (Smart City, Digital Education)
- 8 phases across different time horizons
- 10+ projects with various statuses and priorities
- 3 milestones with success criteria
- Comments with @mentions
- Tags and templates

---

## Integration with Other Tools

See [`docs/INTEGRATION_RECIPES.md`](docs/INTEGRATION_RECIPES.md) for detailed integration guides:

- ✅ **Jira**: Sync projects to Jira epics
- ✅ **Slack**: Milestone notifications
- ✅ **GitHub**: Link repos and sync status from CI/CD
- ✅ **Google Calendar**: Sync milestones to calendar events
- ✅ **BI Tools**: Export data to Tableau/PowerBI
- ✅ **Notion**: Bidirectional sync with Notion pages

---

## Future Extensions

### Phase 4 Ideas

- [ ] **Real-time Collaboration**: WebSocket support for live updates
- [ ] **Advanced Visualizations**: Gantt charts, Kanban boards, progress dashboards
- [ ] **AI-Powered Insights**: Risk analysis, timeline suggestions, dependency detection
- [ ] **Mobile Apps**: iOS and Android native apps
- [ ] **Public Roadmaps**: Share roadmaps publicly with customizable permissions
- [ ] **Community Voting**: Stakeholders vote on project priorities
- [ ] **Multi-tenancy**: Organization/workspace isolation
- [ ] **RBAC**: Fine-grained role-based permissions
- [ ] **Bulk Import/Export**: CSV, Excel, JSON import/export
- [ ] **Integrations Marketplace**: Plugin ecosystem

---

## Contributing

Contributions welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Write tests for new functionality
4. Ensure tests pass (`npm test`)
5. Format code (`npm run format`)
6. Submit a pull request

---

## License

See [LICENSE](LICENSE) file for details.

---

## Support

- **Documentation**: See `docs/` directory
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

---

**Built with ❤️ using TypeScript, Next.js, and Prisma**
