import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdatePhaseSchema } from '@/lib/validations'
import { handleApiError, validateRequest, NotFoundError } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:phases:id')

// GET /api/phases/:id - Get single phase
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ phaseId: params.id }, 'Fetching phase')

    const phase = await prisma.visionPhase.findUnique({
      where: { id: params.id },
      include: {
        projects: {
          orderBy: { createdAt: 'desc' }
        },
        vision: true
      }
    })

    if (!phase) {
      throw new NotFoundError('Phase')
    }

    metrics.recordTiming('api.phases.get', startTime, { status: 'success' })
    return NextResponse.json(phase)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/phases/:id - Update phase
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(UpdatePhaseSchema, body)

    logger.info({ phaseId: params.id, data }, 'Updating phase')

    const phase = await prisma.visionPhase.update({
      where: { id: params.id },
      data,
      include: {
        projects: true
      }
    })

    metrics.recordTiming('api.phases.update', startTime, { status: 'success' })
    return NextResponse.json(phase)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/phases/:id - Delete phase
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ phaseId: params.id }, 'Deleting phase')

    await prisma.visionPhase.delete({
      where: { id: params.id }
    })

    metrics.recordTiming('api.phases.delete', startTime, { status: 'success' })
    return NextResponse.json({ message: 'Phase deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
