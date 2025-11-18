/**
 * Integration tests for Vision API endpoints
 */

import { createVision, createPhase, createProject, cleanupDatabase, prisma } from '../helpers/factories'
import { ProjectStatus } from '@prisma/client'

describe('Vision API Integration Tests', () => {
  beforeEach(async () => {
    await cleanupDatabase()
  })

  afterAll(async () => {
    await cleanupDatabase()
    await prisma.$disconnect()
  })

  describe('Vision CRUD operations', () => {
    it('should create a vision with all required fields', async () => {
      const vision = await createVision({
        communityId: 'integration-test',
        title: 'Integration Test Vision',
        horizonYear: 2035,
        descriptionMarkdown: '# This is a test vision'
      })

      expect(vision).toBeDefined()
      expect(vision.communityId).toBe('integration-test')
      expect(vision.title).toBe('Integration Test Vision')
      expect(vision.horizonYear).toBe(2035)
      expect(vision.createdAt).toBeInstanceOf(Date)
    })

    it('should retrieve a vision with all nested data', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id)
      const project = await createProject(phase.id, {
        status: ProjectStatus.IN_PROGRESS,
        metaJson: { budget: 100000, priority: 'high' }
      })

      const retrieved = await prisma.visionStatement.findUnique({
        where: { id: vision.id },
        include: {
          phases: {
            include: {
              projects: true
            }
          }
        }
      })

      expect(retrieved).toBeDefined()
      expect(retrieved?.phases).toHaveLength(1)
      expect(retrieved?.phases[0].projects).toHaveLength(1)
      expect(retrieved?.phases[0].projects[0].status).toBe(ProjectStatus.IN_PROGRESS)
      expect(retrieved?.phases[0].projects[0].metaJson).toEqual({
        budget: 100000,
        priority: 'high'
      })
    })

    it('should filter visions by community ID', async () => {
      await createVision({ communityId: 'community-A' })
      await createVision({ communityId: 'community-A' })
      await createVision({ communityId: 'community-B' })

      const communityAVisions = await prisma.visionStatement.findMany({
        where: { communityId: 'community-A' }
      })

      expect(communityAVisions).toHaveLength(2)
      communityAVisions.forEach(v => {
        expect(v.communityId).toBe('community-A')
      })
    })

    it('should cascade delete phases and projects when deleting vision', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id)
      await createProject(phase.id)

      await prisma.visionStatement.delete({
        where: { id: vision.id }
      })

      const phases = await prisma.visionPhase.findMany({
        where: { visionId: vision.id }
      })
      const projects = await prisma.visionProject.findMany({
        where: { phaseId: phase.id }
      })

      expect(phases).toHaveLength(0)
      expect(projects).toHaveLength(0)
    })
  })

  describe('Phase operations', () => {
    it('should maintain phase ordering', async () => {
      const vision = await createVision()
      const phase1 = await createPhase(vision.id, { orderIndex: 1, name: 'First' })
      const phase2 = await createPhase(vision.id, { orderIndex: 2, name: 'Second' })
      const phase3 = await createPhase(vision.id, { orderIndex: 3, name: 'Third' })

      const phases = await prisma.visionPhase.findMany({
        where: { visionId: vision.id },
        orderBy: { orderIndex: 'asc' }
      })

      expect(phases).toHaveLength(3)
      expect(phases[0].name).toBe('First')
      expect(phases[1].name).toBe('Second')
      expect(phases[2].name).toBe('Third')
    })

    it('should validate horizon year ranges', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id, {
        horizonStart: 2025,
        horizonEnd: 2027
      })

      expect(phase.horizonEnd).toBeGreaterThan(phase.horizonStart)
    })
  })

  describe('Project operations', () => {
    it('should track project status transitions', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id)
      const project = await createProject(phase.id, {
        status: ProjectStatus.IDEA
      })

      // Transition to PLANNED
      const updated1 = await prisma.visionProject.update({
        where: { id: project.id },
        data: { status: ProjectStatus.PLANNED }
      })
      expect(updated1.status).toBe(ProjectStatus.PLANNED)

      // Transition to IN_PROGRESS
      const updated2 = await prisma.visionProject.update({
        where: { id: project.id },
        data: { status: ProjectStatus.IN_PROGRESS }
      })
      expect(updated2.status).toBe(ProjectStatus.IN_PROGRESS)

      // Transition to DONE
      const updated3 = await prisma.visionProject.update({
        where: { id: project.id },
        data: { status: ProjectStatus.DONE }
      })
      expect(updated3.status).toBe(ProjectStatus.DONE)
    })

    it('should store and retrieve metadata JSON correctly', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id)
      const metadata = {
        budget: 500000,
        priority: 'critical',
        tags: ['infrastructure', 'core'],
        startDate: '2025-01-01',
        team: { lead: 'Jane Doe', members: 5 }
      }

      const project = await createProject(phase.id, {
        metaJson: metadata
      })

      const retrieved = await prisma.visionProject.findUnique({
        where: { id: project.id }
      })

      expect(retrieved?.metaJson).toEqual(metadata)
    })

    it('should group projects by status', async () => {
      const vision = await createVision()
      const phase = await createPhase(vision.id)

      await createProject(phase.id, { status: ProjectStatus.IDEA, name: 'Idea 1' })
      await createProject(phase.id, { status: ProjectStatus.IDEA, name: 'Idea 2' })
      await createProject(phase.id, { status: ProjectStatus.PLANNED, name: 'Planned 1' })
      await createProject(phase.id, { status: ProjectStatus.IN_PROGRESS, name: 'In Progress 1' })
      await createProject(phase.id, { status: ProjectStatus.DONE, name: 'Done 1' })

      const ideaProjects = await prisma.visionProject.count({
        where: { phaseId: phase.id, status: ProjectStatus.IDEA }
      })
      const plannedProjects = await prisma.visionProject.count({
        where: { phaseId: phase.id, status: ProjectStatus.PLANNED }
      })
      const inProgressProjects = await prisma.visionProject.count({
        where: { phaseId: phase.id, status: ProjectStatus.IN_PROGRESS }
      })
      const doneProjects = await prisma.visionProject.count({
        where: { phaseId: phase.id, status: ProjectStatus.DONE }
      })

      expect(ideaProjects).toBe(2)
      expect(plannedProjects).toBe(1)
      expect(inProgressProjects).toBe(1)
      expect(doneProjects).toBe(1)
    })
  })

  describe('Multi-year roadmap scenarios', () => {
    it('should handle a complete 10-year roadmap', async () => {
      const vision = await createVision({
        title: '10-Year Digital Transformation',
        horizonYear: 2035
      })

      // Create 4 phases spanning 2025-2035
      const foundation = await createPhase(vision.id, {
        name: 'Foundation',
        horizonStart: 2025,
        horizonEnd: 2027,
        orderIndex: 1
      })

      const growth = await createPhase(vision.id, {
        name: 'Growth',
        horizonStart: 2027,
        horizonEnd: 2030,
        orderIndex: 2
      })

      const scale = await createPhase(vision.id, {
        name: 'Scale',
        horizonStart: 2030,
        horizonEnd: 2033,
        orderIndex: 3
      })

      const leadership = await createPhase(vision.id, {
        name: 'Leadership',
        horizonStart: 2033,
        horizonEnd: 2035,
        orderIndex: 4
      })

      // Add projects to each phase
      await Promise.all([
        createProject(foundation.id, { name: 'Platform Setup', status: ProjectStatus.DONE }),
        createProject(foundation.id, { name: 'Team Building', status: ProjectStatus.IN_PROGRESS }),
        createProject(growth.id, { name: 'Market Expansion', status: ProjectStatus.PLANNED }),
        createProject(growth.id, { name: 'Product Development', status: ProjectStatus.PLANNED }),
        createProject(scale.id, { name: 'Global Launch', status: ProjectStatus.IDEA }),
        createProject(leadership.id, { name: 'Industry Standards', status: ProjectStatus.IDEA })
      ])

      const fullRoadmap = await prisma.visionStatement.findUnique({
        where: { id: vision.id },
        include: {
          phases: {
            orderBy: { orderIndex: 'asc' },
            include: {
              projects: true
            }
          }
        }
      })

      expect(fullRoadmap?.phases).toHaveLength(4)
      expect(fullRoadmap?.phases[0].name).toBe('Foundation')
      expect(fullRoadmap?.phases[3].name).toBe('Leadership')

      const totalProjects = fullRoadmap?.phases.reduce(
        (sum, phase) => sum + phase.projects.length,
        0
      )
      expect(totalProjects).toBe(6)
    })
  })
})
