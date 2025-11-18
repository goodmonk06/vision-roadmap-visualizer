import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/visions/:id - Get single vision with all details
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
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
      return NextResponse.json(
        { error: 'Vision not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(vision)
  } catch (error) {
    console.error('Error fetching vision:', error)
    return NextResponse.json(
      { error: 'Failed to fetch vision' },
      { status: 500 }
    )
  }
}

// PATCH /api/visions/:id - Update vision
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { title, descriptionMarkdown, horizonYear } = body

    const vision = await prisma.visionStatement.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(descriptionMarkdown && { descriptionMarkdown }),
        ...(horizonYear && { horizonYear })
      },
      include: {
        phases: {
          include: {
            projects: true
          }
        }
      }
    })

    return NextResponse.json(vision)
  } catch (error) {
    console.error('Error updating vision:', error)
    return NextResponse.json(
      { error: 'Failed to update vision' },
      { status: 500 }
    )
  }
}

// DELETE /api/visions/:id - Delete vision
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.visionStatement.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Vision deleted successfully' })
  } catch (error) {
    console.error('Error deleting vision:', error)
    return NextResponse.json(
      { error: 'Failed to delete vision' },
      { status: 500 }
    )
  }
}
