import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateProjectSchema } from '@/lib/validations'
import { handleApiError, validateRequest, NotFoundError } from '@/lib/errors'
import { createLogger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

const logger = createLogger('api:projects:id')

// GET /api/projects/:id - Get single project
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ projectId: params.id }, 'Fetching project')

    const project = await prisma.visionProject.findUnique({
      where: { id: params.id },
      include: {
        phase: {
          include: {
            vision: true
          }
        }
      }
    })

    if (!project) {
      throw new NotFoundError('Project')
    }

    metrics.recordTiming('api.projects.get', startTime, { status: 'success' })
    return NextResponse.json(project)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/projects/:id - Update project
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    const body = await request.json()
    const data = validateRequest(UpdateProjectSchema, body)

    logger.info({ projectId: params.id, data }, 'Updating project')

    const project = await prisma.visionProject.update({
      where: { id: params.id },
      data
    })

    metrics.recordTiming('api.projects.update', startTime, { status: 'success' })
    return NextResponse.json(project)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/projects/:id - Delete project
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()
  try {
    logger.info({ projectId: params.id }, 'Deleting project')

    await prisma.visionProject.delete({
      where: { id: params.id }
    })

    metrics.recordTiming('api.projects.delete', startTime, { status: 'success' })
    return NextResponse.json({ message: 'Project deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
