import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/visions - List all vision statements
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const communityId = searchParams.get('communityId')

    const visions = await prisma.visionStatement.findMany({
      where: communityId ? { communityId } : undefined,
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

    return NextResponse.json(visions)
  } catch (error) {
    console.error('Error fetching visions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch visions' },
      { status: 500 }
    )
  }
}

// POST /api/visions - Create new vision statement
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { communityId, horizonYear, title, descriptionMarkdown } = body

    if (!communityId || !horizonYear || !title || !descriptionMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const vision = await prisma.visionStatement.create({
      data: {
        communityId,
        horizonYear,
        title,
        descriptionMarkdown
      },
      include: {
        phases: {
          include: {
            projects: true
          }
        }
      }
    })

    return NextResponse.json(vision, { status: 201 })
  } catch (error) {
    console.error('Error creating vision:', error)
    return NextResponse.json(
      { error: 'Failed to create vision' },
      { status: 500 }
    )
  }
}
