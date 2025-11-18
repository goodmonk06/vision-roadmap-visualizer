# Vision Roadmap Visualizer

「3年ビジョン」「10年構想」をマイルストーンとプロジェクトに分解し、ロードマップとして可視化するビジョン・ビジュアライザー。

A comprehensive tool to capture long-term vision statements, break them down into strategic phases and concrete projects, and visualize them in interactive timelines and swimlanes.

## Features

### 1. Vision Planning & Management
- **Vision Statements**: Define long-term community visions with target horizon years
- **Strategic Phases**: Break visions into time-bound phases with clear narratives
- **Project Tracking**: Manage concrete projects within each phase
- **Status Management**: Track project status (Idea → Planned → In Progress → Done)

### 2. Interactive Timeline View
- **Visual Roadmap**: See your entire vision on a horizontal timeline
- **Swimlane Display**: Phases displayed as swimlanes with projects
- **Status Overview**: Quick summary of all project statuses
- **Markdown Support**: Rich text descriptions for visions, phases, and projects

### 3. Full CRUD API
- RESTful API for visions, phases, and projects
- Nested data relationships with cascading operations
- Flexible metadata storage with JSON fields

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Testing**: Jest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)
- npm or yarn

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

3. **Start PostgreSQL with Docker**
   ```bash
   npm run docker:up
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed with sample data
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
vision-roadmap-visualizer/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   │   ├── visions/       # Vision CRUD endpoints
│   │   │   ├── phases/        # Phase CRUD endpoints
│   │   │   └── projects/      # Project CRUD endpoints
│   │   ├── visions/           # Vision pages
│   │   ├── timeline/          # Timeline view page
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── TimelineView.tsx   # Timeline visualization
│   │   ├── VisionEditor.tsx   # Vision form
│   │   ├── PhaseEditor.tsx    # Phase form
│   │   └── ProjectEditor.tsx  # Project form
│   └── lib/
│       └── prisma.ts          # Prisma client singleton
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script
├── __tests__/                 # Test files
├── docker-compose.yml         # PostgreSQL container
└── package.json               # Dependencies & scripts
```

## Domain Model

### VisionStatement
Represents a long-term vision for a community or organization.

```typescript
{
  id: string
  communityId: string
  horizonYear: number
  title: string
  descriptionMarkdown: string
  createdAt: DateTime
  phases: VisionPhase[]
}
```

### VisionPhase
A strategic phase within a vision's timeline.

```typescript
{
  id: string
  visionId: string
  orderIndex: number
  name: string
  horizonStart: number  // Year
  horizonEnd: number    // Year
  narrativeMarkdown: string
  createdAt: DateTime
  projects: VisionProject[]
}
```

### VisionProject
A concrete project or initiative within a phase.

```typescript
{
  id: string
  phaseId: string
  name: string
  descriptionMarkdown: string
  status: 'IDEA' | 'PLANNED' | 'IN_PROGRESS' | 'DONE'
  ownerRef?: string
  metaJson?: Json  // Flexible metadata (budget, priority, tags, etc.)
  createdAt: DateTime
}
```

## API Reference

### Visions

- `GET /api/visions` - List all visions (with optional `?communityId=` filter)
- `POST /api/visions` - Create new vision
- `GET /api/visions/:id` - Get vision details with all phases and projects
- `PATCH /api/visions/:id` - Update vision
- `DELETE /api/visions/:id` - Delete vision (cascades to phases and projects)

### Phases

- `POST /api/phases` - Create new phase
- `GET /api/phases/:id` - Get phase details
- `PATCH /api/phases/:id` - Update phase
- `DELETE /api/phases/:id` - Delete phase (cascades to projects)

### Projects

- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

## Development Scripts

```bash
# Development
npm run dev              # Start Next.js dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# Database
npm run docker:up        # Start PostgreSQL container
npm run docker:down      # Stop PostgreSQL container
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:seed          # Seed database with sample data
npm run db:studio        # Open Prisma Studio (GUI)

# Testing
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
```

## Sample Data

The seed script (`npm run db:seed`) creates two comprehensive examples:

1. **Sustainable Smart City Initiative (2025-2035)**
   - 10-year vision with 4 strategic phases
   - Multiple projects covering infrastructure, energy, mobility, and innovation
   - Realistic budget and priority metadata

2. **Digital Education Transformation (2025-2028)**
   - 3-year vision with 2 phases
   - Projects focused on EdTech and personalized learning

## Integration with Other Tools

This vision roadmap visualizer is designed to complement other planning tools:

### Project Management Tools
- **Jira/Asana**: Export project IDs to `ownerRef` field for linking
- **GitHub Projects**: Store issue/PR URLs in `metaJson`

### Strategic Planning
- **OKR Tools**: Link objectives in `metaJson`
- **Balanced Scorecard**: Tag projects with perspectives

### Business Intelligence
- **Data Warehouses**: Export timeline data via API for BI dashboards
- **Analytics**: Track progress metrics over time

### Communication
- **Confluence/Notion**: Embed timeline views via screenshots or API integration
- **Slack/Teams**: Send updates on project status changes

## Testing

The project includes example tests:

```bash
# Run all tests
npm test

# Test coverage includes:
# - API endpoint validation
# - Component rendering
# - Data model validation
```

## Database Management

### View Database with Prisma Studio
```bash
npm run db:studio
```

### Reset Database
```bash
# Stop containers
npm run docker:down

# Start fresh
npm run docker:up
npm run db:push
npm run db:seed
```

### Migrations (Production)
For production, use Prisma migrations instead of `db:push`:

```bash
npx prisma migrate dev --name init
npx prisma migrate deploy
```

## Environment Variables

Create a `.env` file (already configured):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vision_roadmap?schema=public"
```

## Deployment

### Docker Deployment
The project includes a `docker-compose.yml` for PostgreSQL. For full-stack deployment:

1. Build the Next.js app: `npm run build`
2. Deploy the `postgres` service
3. Run database migrations
4. Deploy the Next.js app with environment variables

### Recommended Platforms
- **Vercel**: Automatic Next.js deployment
- **Railway**: PostgreSQL + Next.js hosting
- **AWS/GCP/Azure**: Container-based deployment

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Write tests for new functionality
4. Ensure tests pass: `npm test`
5. Submit a pull request

## License

See LICENSE file for details.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Built with TypeScript, Next.js, and Prisma**
