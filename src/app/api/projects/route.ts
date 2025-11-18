import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ProjectStatus } from '@prisma/client'

// POST /api/projects - Create new project
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { phaseId, name, descriptionMarkdown, status, ownerRef, metaJson } = body

    if (!phaseId || !name || !descriptionMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const project = await prisma.visionProject.create({
      data: {
        phaseId,
        name,
        descriptionMarkdown,
        status: status || ProjectStatus.IDEA,
        ownerRef,
        metaJson
      }
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
