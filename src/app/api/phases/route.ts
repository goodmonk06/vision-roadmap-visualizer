import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST /api/phases - Create new phase
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { visionId, name, horizonStart, horizonEnd, narrativeMarkdown, orderIndex } = body

    if (!visionId || !name || !horizonStart || !horizonEnd || !narrativeMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // If orderIndex not provided, get the max and add 1
    let finalOrderIndex = orderIndex
    if (finalOrderIndex === undefined) {
      const maxPhase = await prisma.visionPhase.findFirst({
        where: { visionId },
        orderBy: { orderIndex: 'desc' }
      })
      finalOrderIndex = maxPhase ? maxPhase.orderIndex + 1 : 1
    }

    const phase = await prisma.visionPhase.create({
      data: {
        visionId,
        name,
        horizonStart,
        horizonEnd,
        narrativeMarkdown,
        orderIndex: finalOrderIndex
      },
      include: {
        projects: true
      }
    })

    return NextResponse.json(phase, { status: 201 })
  } catch (error) {
    console.error('Error creating phase:', error)
    return NextResponse.json(
      { error: 'Failed to create phase' },
      { status: 500 }
    )
  }
}
