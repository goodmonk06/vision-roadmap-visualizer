import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateVisionSchema, VisionQuerySchema } from '@/lib/validations'
import { handleApiError, validateRequest } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:visions')

// GET /api/visions - List all vision statements
export async function GET(request: Request) {
  const startTime = Date.now()
  try {
    const { searchParams } = new URL(request.url)
    const params = validateRequest(VisionQuerySchema, {
      communityId: searchParams.get('communityId')
    })

    logger.info({ params }, 'Fetching visions')

    const visions = await prisma.visionStatement.findMany({
      where: params.communityId ? { communityId: params.communityId } : undefined,
      include: {
        phases: {
          orderBy: { orderIndex: 'asc' },
          include: {
            projects: {
              orderBy: { createdAt: 'desc' }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    metrics.recordTiming('api.visions.list', startTime, { status: 'success' })
    metrics.recordCounter('api.visions.list', 1, { status: 'success' })

    return NextResponse.json(visions)
  } catch (error) {
    metrics.recordCounter('api.visions.list', 1, { status: 'error' })
    return handleApiError(error)
  }
}

// POST /api/visions - Create new vision statement
export async function POST(request: Request) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(CreateVisionSchema, body)

    logger.info({ data }, 'Creating vision')

    const vision = await prisma.visionStatement.create({
      data,
      include: {
        phases: {
          include: {
            projects: true
          }
        }
      }
    })

    metrics.recordTiming('api.visions.create', startTime, { status: 'success' })
    metrics.recordCounter('api.visions.create', 1, { status: 'success' })

    return NextResponse.json(vision, { status: 201 })
  } catch (error) {
    metrics.recordCounter('api.visions.create', 1, { status: 'error' })
    return handleApiError(error)
  }
}
