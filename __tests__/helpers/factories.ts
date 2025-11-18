import { PrismaClient, ProjectStatus } from '@prisma/client'

export const prisma = new PrismaClient()

export async function createVision(data?: Partial<{
  communityId: string
  horizonYear: number
  title: string
  descriptionMarkdown: string
}>) {
  return prisma.visionStatement.create({
    data: {
      communityId: data?.communityId || 'test-community',
      horizonYear: data?.horizonYear || 2030,
      title: data?.title || 'Test Vision',
      descriptionMarkdown: data?.descriptionMarkdown || '# Test Description'
    }
  })
}

export async function createPhase(visionId: string, data?: Partial<{
  name: string
  horizonStart: number
  horizonEnd: number
  narrativeMarkdown: string
  orderIndex: number
}>) {
  return prisma.visionPhase.create({
    data: {
      visionId,
      name: data?.name || 'Test Phase',
      horizonStart: data?.horizonStart || 2025,
      horizonEnd: data?.horizonEnd || 2027,
      narrativeMarkdown: data?.narrativeMarkdown || '## Test Narrative',
      orderIndex: data?.orderIndex || 1
    }
  })
}

export async function createProject(phaseId: string, data?: Partial<{
  name: string
  descriptionMarkdown: string
  status: ProjectStatus
  ownerRef: string
  metaJson: any
}>) {
  return prisma.visionProject.create({
    data: {
      phaseId,
      name: data?.name || 'Test Project',
      descriptionMarkdown: data?.descriptionMarkdown || '### Test Description',
      status: data?.status || ProjectStatus.IDEA,
      ownerRef: data?.ownerRef,
      metaJson: data?.metaJson
    }
  })
}

export async function cleanupDatabase() {
  await prisma.visionProject.deleteMany()
  await prisma.visionPhase.deleteMany()
  await prisma.visionStatement.deleteMany()
}
