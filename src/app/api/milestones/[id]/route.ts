import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateMilestoneSchema } from '@/lib/validations'
import { handleApiError, validateRequest, NotFoundError } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:milestones:id')

// GET /api/milestones/:id
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    const milestone = await prisma.visionMilestone.findUnique({
      where: { id: params.id },
      include: {
        vision: { select: { id: true, title: true } },
        phase: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
        comments: { orderBy: { createdAt: 'asc' } }
      }
    })

    if (!milestone) {
      throw new NotFoundError('Milestone')
    }

    metrics.recordTiming('api.milestones.get', startTime, { status: 'success' })
    return NextResponse.json(milestone)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/milestones/:id
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(UpdateMilestoneSchema, body)

    const milestone = await prisma.visionMilestone.update({
      where: { id: params.id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.descriptionMarkdown !== undefined && { descriptionMarkdown: data.descriptionMarkdown }),
        ...(data.targetDate && { targetDate: new Date(data.targetDate) }),
        ...(data.completedAt !== undefined && { 
          completedAt: data.completedAt ? new Date(data.completedAt) : null 
        }),
        ...(data.status && { status: data.status }),
        ...(data.successCriteria && { successCriteria: data.successCriteria }),
        ...(data.metaJson !== undefined && { metaJson: data.metaJson })
      }
    })

    metrics.recordTiming('api.milestones.update', startTime, { status: 'success' })
    return NextResponse.json(milestone)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/milestones/:id
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    await prisma.visionMilestone.delete({
      where: { id: params.id }
    })

    metrics.recordTiming('api.milestones.delete', startTime, { status: 'success' })
    return NextResponse.json({ message: 'Milestone deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
