import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateMilestoneSchema } from '@/lib/validations'
import { handleApiError, validateRequest } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:milestones')

// GET /api/milestones - List milestones
export async function GET(request: Request) {
  const startTime = Date.now()
  try {
    const { searchParams } = new URL(request.url)
    const visionId = searchParams.get('visionId')
    const phaseId = searchParams.get('phaseId')
    const projectId = searchParams.get('projectId')
    const status = searchParams.get('status')

    logger.info({ visionId, phaseId, projectId, status }, 'Fetching milestones')

    const milestones = await prisma.visionMilestone.findMany({
      where: {
        ...(visionId && { visionId }),
        ...(phaseId && { phaseId }),
        ...(projectId && { projectId }),
        ...(status && { status: status as any })
      },
      include: {
        vision: { select: { id: true, title: true } },
        phase: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } }
      },
      orderBy: { targetDate: 'asc' }
    })

    metrics.recordTiming('api.milestones.list', startTime, { status: 'success' })
    return NextResponse.json(milestones)
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/milestones - Create milestone
export async function POST(request: Request) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(CreateMilestoneSchema, body)

    logger.info({ data }, 'Creating milestone')

    const milestone = await prisma.visionMilestone.create({
      data: {
        ...(data.visionId && { visionId: data.visionId }),
        ...(data.phaseId && { phaseId: data.phaseId }),
        ...(data.projectId && { projectId: data.projectId }),
        title: data.title,
        descriptionMarkdown: data.descriptionMarkdown,
        targetDate: new Date(data.targetDate),
        successCriteria: data.successCriteria || [],
        metaJson: data.metaJson
      },
      include: {
        vision: { select: { id: true, title: true } },
        phase: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } }
      }
    })

    metrics.recordTiming('api.milestones.create', startTime, { status: 'success' })
    return NextResponse.json(milestone, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
