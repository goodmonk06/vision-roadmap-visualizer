# Integration Recipes

Common integration patterns for connecting the Vision Roadmap Visualizer with other tools and services.

## Table of Contents

1. [Jira Integration](#jira-integration)
2. [Slack Notifications](#slack-notifications)
3. [GitHub Projects](#github-projects)
4. [Google Calendar](#google-calendar)
5. [Data Export to BI Tools](#data-export-to-bi-tools)
6. [Notion Sync](#notion-sync)

---

## Jira Integration

### Sync Projects to Jira Issues

Map `VisionProject` to Jira issues for execution tracking.

**Approach:**
- Store Jira issue key in `project.metaJson.jiraKey`
- Bidirectional sync via Jira webhooks + API calls

```typescript
// Create Jira issue when project is created
eventBus.on('project.created', async (event) => {
  const project = event.payload
  
  const jiraIssue = await jiraClient.createIssue({
    summary: project.name,
    description: project.descriptionMarkdown,
    issuetype: 'Epic'
  })
  
  await prisma.visionProject.update({
    where: { id: project.id },
    data: {
      metaJson: { ...project.metaJson, jiraKey: jiraIssue.key }
    }
  })
})
```

**Benefits:**
- Keep strategic vision and tactical execution in sync
- Developers work in Jira, leadership sees roadmap

---

## Slack Notifications

### Send Milestone Alerts to Slack

Use the notification adapter pattern:

```typescript
import { WebhookNotificationAdapter } from '@/lib/adapters/notifications'
import { setNotificationAdapter } from '@/lib/adapters/notifications'

// Configure Slack webhook adapter
const slackAdapter = new WebhookNotificationAdapter(
  process.env.SLACK_WEBHOOK_URL!
)
setNotificationAdapter(slackAdapter)

// Subscribe to milestone events
eventBus.on('milestone.completed', async (event) => {
  const milestone = event.payload
  
  await slackAdapter.send({
    title: `🎉 Milestone Completed: ${milestone.title}`,
    message: `Target: ${milestone.targetDate}\nCompleted: ${milestone.completedAt}`,
    recipient: '#roadmap-updates'
  })
})
```

**Slack Message Format:**
```json
{
  "text": "🎉 Milestone Completed: Platform MVP Launch",
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "*Milestone:* Platform MVP Launch\n*Target:* 2025-06-30\n*Completed:* 2025-07-15"
      }
    }
  ]
}
```

---

## GitHub Projects

### Link Projects to GitHub Repos

Store GitHub repo URL in `project.metaJson.githubRepo`

```typescript
// Sync project status from GitHub Actions
async function syncFromGitHub(projectId: string) {
  const project = await prisma.visionProject.findUnique({
    where: { id: projectId }
  })
  
  const repoUrl = project?.metaJson?.githubRepo
  if (!repoUrl) return
  
  const [owner, repo] = parseGitHubUrl(repoUrl)
  const workflows = await githubClient.listWorkflows(owner, repo)
  
  // Update project based on CI/CD status
  const allPassing = workflows.every(w => w.status === 'success')
  
  if (allPassing && project.status === 'IN_PROGRESS') {
    await prisma.visionProject.update({
      where: { id: projectId },
      data: { status: 'DONE' }
    })
  }
}
```

---

## Google Calendar

### Sync Milestones to Calendar

Create calendar events for milestone target dates:

```typescript
import { google } from 'googleapis'

const calendar = google.calendar('v3')

eventBus.on('milestone.created', async (event) => {
  const milestone = event.payload
  
  await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: `🎯 ${milestone.title}`,
      description: milestone.descriptionMarkdown,
      start: {
        date: milestone.targetDate.toISOString().split('T')[0]
      },
      end: {
        date: milestone.targetDate.toISOString().split('T')[0]
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 7 * 24 * 60 },  // 1 week before
          { method: 'popup', minutes: 24 * 60 }       // 1 day before
        ]
      }
    }
  })
})
```

---

## Data Export to BI Tools

### Export to Tableau/PowerBI

Create API endpoint for data export:

```typescript
// src/app/api/analytics/export/route.ts
export async function GET(request: Request) {
  const visions = await prisma.visionStatement.findMany({
    include: {
      phases: {
        include: {
          projects: true,
          milestones: true
        }
      }
    }
  })
  
  // Flatten for BI tools
  const rows = visions.flatMap(vision =>
    vision.phases.flatMap(phase =>
      phase.projects.map(project => ({
        vision_id: vision.id,
        vision_title: vision.title,
        horizon_year: vision.horizonYear,
        phase_name: phase.name,
        phase_start: phase.horizonStart,
        phase_end: phase.horizonEnd,
        project_id: project.id,
        project_name: project.name,
        project_status: project.status,
        project_priority: project.priority,
        estimated_effort: project.estimatedEffort,
        actual_effort: project.actualEffort,
        budget: project.metaJson?.budget
      }))
    )
  )
  
  return new Response(
    rows.map(r => Object.values(r).join(',')).join('\n'),
    {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="roadmap-export.csv"'
      }
    }
  )
}
```

---

## Notion Sync

### Bidirectional Sync with Notion

Use Notion API to keep pages in sync:

```typescript
import { Client } from '@notionhq/client'

const notion = new Client({ auth: process.env.NOTION_API_KEY })

// Export vision to Notion page
async function exportToNotion(visionId: string) {
  const vision = await prisma.visionStatement.findUnique({
    where: { id: visionId },
    include: { phases: { include: { projects: true } } }
  })
  
  const page = await notion.pages.create({
    parent: { database_id: process.env.NOTION_DATABASE_ID! },
    properties: {
      Name: { title: [{ text: { content: vision.title } }] },
      'Horizon Year': { number: vision.horizonYear },
      Status: { select: { name: vision.status } }
    },
    children: [
      // Add phases and projects as blocks
    ]
  })
  
  await prisma.visionStatement.update({
    where: { id: visionId },
    data: {
      metaJson: { notionPageId: page.id }
    }
  })
}
```

---

## Custom Webhooks

### Trigger External Systems

Configure webhook URLs in environment:

```typescript
eventBus.on('project.status_changed', async (event) => {
  const webhookUrl = process.env.PROJECT_WEBHOOK_URL
  if (!webhookUrl) return
  
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'project.status_changed',
      project: event.payload,
      timestamp: event.timestamp
    })
  })
})
```

---

## Best Practices

1. **Use Adapters**: Implement `INotificationAdapter`, `IStorageAdapter` for swappable integrations
2. **Event-Driven**: Subscribe to domain events rather than coupling directly
3. **Store References**: Save external IDs in `metaJson` for bidirectional sync
4. **Handle Failures**: Implement retry logic and dead-letter queues
5. **Rate Limiting**: Respect API rate limits of external services
6. **Webhooks**: Use webhooks for real-time updates when available
7. **Batch Operations**: Batch API calls to reduce latency
8. **Idempotency**: Design sync operations to be idempotent
