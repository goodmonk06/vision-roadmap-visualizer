import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ProjectStatus } from '@prisma/client'
import { CreateProjectSchema } from '@/lib/validations'
import { handleApiError, validateRequest } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:projects')

// POST /api/projects - Create new project
export async function POST(request: Request) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(CreateProjectSchema, body)

    logger.info({ data }, 'Creating project')

    const project = await prisma.visionProject.create({
      data: {
        phaseId: data.phaseId,
        name: data.name,
        descriptionMarkdown: data.descriptionMarkdown,
        status: data.status || ProjectStatus.IDEA,
        ownerRef: data.ownerRef,
        metaJson: data.metaJson
      }
    })

    metrics.recordTiming('api.projects.create', startTime, { status: 'success' })
    metrics.recordCounter('api.projects.create', 1, { status: 'success' })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    metrics.recordCounter('api.projects.create', 1, { status: 'error' })
    return handleApiError(error)
  }
}
