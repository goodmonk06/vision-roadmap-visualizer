import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/phases/:id - Get single phase
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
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
      return NextResponse.json(
        { error: 'Phase not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(phase)
  } catch (error) {
    console.error('Error fetching phase:', error)
    return NextResponse.json(
      { error: 'Failed to fetch phase' },
      { status: 500 }
    )
  }
}

// PATCH /api/phases/:id - Update phase
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, horizonStart, horizonEnd, narrativeMarkdown, orderIndex } = body

    const phase = await prisma.visionPhase.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(horizonStart && { horizonStart }),
        ...(horizonEnd && { horizonEnd }),
        ...(narrativeMarkdown && { narrativeMarkdown }),
        ...(orderIndex !== undefined && { orderIndex })
      },
      include: {
        projects: true
      }
    })

    return NextResponse.json(phase)
  } catch (error) {
    console.error('Error updating phase:', error)
    return NextResponse.json(
      { error: 'Failed to update phase' },
      { status: 500 }
    )
  }
}

// DELETE /api/phases/:id - Delete phase
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.visionPhase.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Phase deleted successfully' })
  } catch (error) {
    console.error('Error deleting phase:', error)
    return NextResponse.json(
      { error: 'Failed to delete phase' },
      { status: 500 }
    )
  }
}
