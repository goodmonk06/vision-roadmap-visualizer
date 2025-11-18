import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateVisionSchema } from '@/lib/validations'
import { handleApiError, validateRequest, NotFoundError } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:visions:id')

// GET /api/visions/:id - Get single vision with all details
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ visionId: params.id }, 'Fetching vision')

    const vision = await prisma.visionStatement.findUnique({
      where: { id: params.id },
      include: {
        phases: {
          orderBy: { orderIndex: 'asc' },
          include: {
            projects: {
              orderBy: { createdAt: 'desc' }
            }
          }
        }
      }
    })

    if (!vision) {
      throw new NotFoundError('Vision')
    }

    metrics.recordTiming('api.visions.get', startTime, { status: 'success' })
    return NextResponse.json(vision)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/visions/:id - Update vision
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(UpdateVisionSchema, body)

    logger.info({ visionId: params.id, data }, 'Updating vision')

    const vision = await prisma.visionStatement.update({
      where: { id: params.id },
      data,
      include: {
        phases: {
          include: {
            projects: true
          }
        }
      }
    })

    metrics.recordTiming('api.visions.update', startTime, { status: 'success' })
    return NextResponse.json(vision)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/visions/:id - Delete vision
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ visionId: params.id }, 'Deleting vision')

    await prisma.visionStatement.delete({
      where: { id: params.id }
    })

    metrics.recordTiming('api.visions.delete', startTime, { status: 'success' })
    return NextResponse.json({ message: 'Vision deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
