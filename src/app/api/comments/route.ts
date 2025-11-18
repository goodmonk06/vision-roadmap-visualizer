import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateCommentSchema } from '@/lib/validations'
import { handleApiError, validateRequest } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:comments')

// GET /api/comments - List comments
export async function GET(request: Request) {
  const startTime = Date.now()
  try {
    const { searchParams } = new URL(request.url)
    const visionId = searchParams.get('visionId')
    const phaseId = searchParams.get('phaseId')
    const projectId = searchParams.get('projectId')
    const milestoneId = searchParams.get('milestoneId')

    const comments = await prisma.visionComment.findMany({
      where: {
        ...(visionId && { visionId }),
        ...(phaseId && { phaseId }),
        ...(projectId && { projectId }),
        ...(milestoneId && { milestoneId }),
        parentCommentId: null // Only top-level comments
      },
      include: {
        replies: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    metrics.recordTiming('api.comments.list', startTime, { status: 'success' })
    return NextResponse.json(comments)
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/comments - Create comment
export async function POST(request: Request) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(CreateCommentSchema, body)

    const comment = await prisma.visionComment.create({
      data: {
        ...(data.visionId && { visionId: data.visionId }),
        ...(data.phaseId && { phaseId: data.phaseId }),
        ...(data.projectId && { projectId: data.projectId }),
        ...(data.milestoneId && { milestoneId: data.milestoneId }),
        ...(data.parentCommentId && { parentCommentId: data.parentCommentId }),
        authorRef: data.authorRef,
        contentMarkdown: data.contentMarkdown,
        mentions: data.mentions || []
      }
    })

    metrics.recordTiming('api.comments.create', startTime, { status: 'success' })
    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
