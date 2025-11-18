import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreatePhaseSchema } from '@/lib/validations'
import { handleApiError, validateRequest } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:phases')

// POST /api/phases - Create new phase
export async function POST(request: Request) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(CreatePhaseSchema, body)

    logger.info({ data }, 'Creating phase')

    // If orderIndex not provided, get the max and add 1
    let finalOrderIndex = data.orderIndex
    if (finalOrderIndex === undefined) {
      const maxPhase = await prisma.visionPhase.findFirst({
        where: { visionId: data.visionId },
        orderBy: { orderIndex: 'desc' }
      })
      finalOrderIndex = maxPhase ? maxPhase.orderIndex + 1 : 1
    }

    const phase = await prisma.visionPhase.create({
      data: {
        visionId: data.visionId,
        name: data.name,
        horizonStart: data.horizonStart,
        horizonEnd: data.horizonEnd,
        narrativeMarkdown: data.narrativeMarkdown,
        orderIndex: finalOrderIndex
      },
      include: {
        projects: true
      }
    })

    metrics.recordTiming('api.phases.create', startTime, { status: 'success' })
    metrics.recordCounter('api.phases.create', 1, { status: 'success' })

    return NextResponse.json(phase, { status: 201 })
  } catch (error) {
    metrics.recordCounter('api.phases.create', 1, { status: 'error' })
    return handleApiError(error)
  }
}
