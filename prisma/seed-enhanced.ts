import { PrismaClient, ProjectStatus, MilestoneStatus, VisionStatus, VisibilityLevel, ProjectPriority, PhaseConfidence } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting enhanced seed...')

  // Clean up existing data
  await prisma.visionComment.deleteMany()
  await prisma.visionMilestone.deleteMany()
  await prisma.visionProject.deleteMany()
  await prisma.visionPhase.deleteMany()
  await prisma.visionStatement.deleteMany()
  await prisma.visionTemplate.deleteMany()
  await prisma.visionTagAssignment.deleteMany()
  await prisma.visionTag.deleteMany()

  // Create tags
  const tags = await Promise.all([
    prisma.visionTag.create({ data: { communityId: 'community-001', name: 'infrastructure', color: '#3b82f6' } }),
    prisma.visionTag.create({ data: { communityId: 'community-001', name: 'sustainability', color: '#10b981' } }),
    prisma.visionTag.create({ data: { communityId: 'community-001', name: 'innovation', color: '#8b5cf6' } }),
    prisma.visionTag.create({ data: { communityId: 'community-001', name: 'community', color: '#f59e0b' } }),
  ])

  // Scenario 1: Comprehensive 10-year Smart City vision
  const smartCityVision = await prisma.visionStatement.create({
    data: {
      communityId: 'community-001',
      horizonYear: 2035,
      title: 'Sustainable Smart City Initiative 2035',
      descriptionMarkdown: `# Vision 2035: Carbon-Neutral Smart City

Our vision is to transform our city into a **leading sustainable smart city** by 2035, serving as a model for urban innovation worldwide.

## Key Pillars

1. **Carbon Neutral Operations** - Achieve net-zero carbon emissions across all city services
2. **Smart Infrastructure** - Deploy IoT-enabled infrastructure for efficient resource management
3. **Community Engagement** - Empower citizens through technology and participatory governance
4. **Economic Growth** - Build a thriving green technology ecosystem

## Success Metrics

- 100% renewable energy by 2035
- 50% reduction in waste to landfill
- 30% increase in citizen satisfaction
- Create 10,000+ green tech jobs`,
      status: VisionStatus.ACTIVE,
      visibility: VisibilityLevel.PUBLIC,
      tags: ['smart-city', 'sustainability', 'long-term'],
    }
  })

  // Foundation Phase (2025-2027)
  const foundationPhase = await prisma.visionPhase.create({
    data: {
      visionId: smartCityVision.id,
      orderIndex: 1,
      name: 'Foundation Phase',
      horizonStart: 2025,
      horizonEnd: 2027,
      confidence: PhaseConfidence.HIGH,
      assumptions: 'Assumes stable funding and political support',
      risks: ['Budget cuts', 'Technology adoption resistance', 'Regulatory delays'],
      narrativeMarkdown: `## Foundation Phase (2025-2027)

Establish core infrastructure and governance frameworks.

### Objectives
- Design smart city platform architecture
- Launch pilot programs in 3 districts
- Secure stakeholder buy-in
- Establish baseline metrics`
    }
  })

  const platformProject = await prisma.visionProject.create({
    data: {
      phaseId: foundationPhase.id,
      name: 'Smart City Platform Architecture',
      descriptionMarkdown: `Design and build the core platform powering all smart city services.

**Technical Scope:**
- Cloud-native microservices architecture
- Real-time IoT sensor network (10,000+ devices)
- Citizen-facing mobile and web applications
- Open APIs for third-party integrations

**Team:** 15 engineers, 3 architects`,
      status: ProjectStatus.DONE,
      priority: ProjectPriority.CRITICAL,
      ownerRef: 'tech-team-001',
      estimatedEffort: 180,
      actualEffort: 195,
      startDate: new Date('2025-01-15'),
      endDate: new Date('2025-12-31'),
      completedAt: new Date('2025-12-20'),
      tags: ['platform', 'infrastructure', 'core'],
      metaJson: {
        budget: 2500000,
        technologies: ['Kubernetes', 'PostgreSQL', 'MQTT', 'React'],
        certifications: ['ISO 27001', 'SOC 2']
      }
    }
  })

  // Add milestone to platform project
  await prisma.visionMilestone.create({
    data: {
      projectId: platformProject.id,
      title: 'Platform MVP Launch',
      descriptionMarkdown: 'Launch minimum viable platform with core features',
      targetDate: new Date('2025-06-30'),
      completedAt: new Date('2025-07-15'),
      status: MilestoneStatus.COMPLETED,
      successCriteria: ['API response time < 200ms', '99.9% uptime', 'Support 1000 concurrent users']
    }
  })

  const energyProject = await prisma.visionProject.create({
    data: {
      phaseId: foundationPhase.id,
      name: 'Renewable Energy Assessment',
      descriptionMarkdown: `Comprehensive assessment of renewable energy potential.

**Deliverables:**
- Solar potential mapping (GIS analysis)
- Wind energy feasibility study
- Geothermal opportunities analysis
- 10-year implementation roadmap`,
      status: ProjectStatus.IN_PROGRESS,
      priority: ProjectPriority.HIGH,
      ownerRef: 'sustainability-team',
      estimatedEffort: 90,
      startDate: new Date('2025-03-01'),
      tags: ['energy', 'sustainability', 'assessment'],
      metaJson: {
        budget: 500000,
        consultants: ['Green Energy Corp', 'Sustainability Advisors Inc']
      }
    }
  })

  // Add comment to energy project
  await prisma.visionComment.create({
    data: {
      projectId: energyProject.id,
      authorRef: 'jane.doe@example.com',
      contentMarkdown: 'Great progress on the solar mapping! The preliminary results show 40% more potential than we initially estimated. @john.smith we should allocate more budget to solar installations.',
      mentions: ['john.smith@example.com']
    }
  })

  const citizenPortalProject = await prisma.visionProject.create({
    data: {
      phaseId: foundationPhase.id,
      name: 'Citizen Engagement Portal',
      descriptionMarkdown: `Digital platform for citizens to engage with city services.

**Features:**
- Service request tracking (311 integration)
- Community forums and discussions
- Voting on city initiatives
- Real-time city data dashboards (traffic, air quality, etc.)`,
      status: ProjectStatus.PLANNED,
      priority: ProjectPriority.MEDIUM,
      ownerRef: 'engagement-team',
      estimatedEffort: 120,
      tags: ['engagement', 'digital', 'citizen-services'],
      metaJson: {
        budget: 800000
      }
    }
  })

  // Acceleration Phase (2027-2030)
  const accelerationPhase = await prisma.visionPhase.create({
    data: {
      visionId: smartCityVision.id,
      orderIndex: 2,
      name: 'Acceleration Phase',
      horizonStart: 2027,
      horizonEnd: 2030,
      confidence: PhaseConfidence.MEDIUM,
      assumptions: 'Assumes successful pilot outcomes and continued funding',
      risks: ['Supply chain disruptions', 'Skilled labor shortage', 'Public acceptance challenges'],
      narrativeMarkdown: `## Acceleration Phase (2027-2030)

Scale successful pilots city-wide and accelerate clean energy transition.

### Objectives
- Deploy IoT sensors across entire city
- Achieve 50% renewable energy mix
- Launch smart mobility system
- Create digital twin of city infrastructure`
    }
  })

  // Add multiple projects to acceleration phase
  await prisma.visionProject.createMany({
    data: [
      {
        phaseId: accelerationPhase.id,
        name: 'Smart Traffic Management System',
        descriptionMarkdown: 'AI-powered traffic management to reduce congestion by 30%',
        status: ProjectStatus.IDEA,
        priority: ProjectPriority.HIGH,
        ownerRef: 'transport-team',
        estimatedEffort: 150,
        tags: ['mobility', 'ai', 'traffic'],
        metaJson: { budget: 5000000 }
      },
      {
        phaseId: accelerationPhase.id,
        name: 'Distributed Solar Grid Deployment',
        descriptionMarkdown: 'Deploy 10,000 solar installations across public buildings',
        status: ProjectStatus.IDEA,
        priority: ProjectPriority.CRITICAL,
        ownerRef: 'energy-team',
        estimatedEffort: 365,
        tags: ['solar', 'renewable', 'grid'],
        metaJson: { budget: 15000000, capacity: '100 MW' }
      },
      {
        phaseId: accelerationPhase.id,
        name: 'Waste-to-Energy Facilities',
        descriptionMarkdown: 'Convert municipal waste into clean energy',
        status: ProjectStatus.IDEA,
        priority: ProjectPriority.HIGH,
        ownerRef: 'sustainability-team',
        estimatedEffort: 540,
        tags: ['waste', 'energy', 'circular-economy'],
        metaJson: { budget: 20000000, facilities: 3 }
      }
    ]
  })

  // Transformation Phase (2030-2033)
  const transformationPhase = await prisma.visionPhase.create({
    data: {
      visionId: smartCityVision.id,
      orderIndex: 3,
      name: 'Transformation Phase',
      horizonStart: 2030,
      horizonEnd: 2033,
      confidence: PhaseConfidence.MEDIUM,
      narrativeMarkdown: `## Transformation Phase (2030-2033)

Achieve fundamental transformation of city operations.

### Objectives
- 80% renewable energy achieved
- Carbon-neutral public services
- AI-driven predictive city management
- Establish green tech innovation hub`
    }
  })

  // Leadership Phase (2033-2035)
  const leadershipPhase = await prisma.visionPhase.create({
    data: {
      visionId: smartCityVision.id,
      orderIndex: 4,
      name: 'Leadership Phase',
      horizonStart: 2033,
      horizonEnd: 2035,
      confidence: PhaseConfidence.LOW,
      narrativeMarkdown: `## Leadership Phase (2033-2035)

Establish the city as a global leader in sustainable smart city innovation.

### Objectives
- 100% carbon neutral operations
- Share best practices with 10+ cities globally
- Host annual international smart city summit`
    }
  })

  // Vision-level milestone
  await prisma.visionMilestone.create({
    data: {
      visionId: smartCityVision.id,
      title: '50% Renewable Energy Milestone',
      descriptionMarkdown: 'Achieve 50% of city energy from renewable sources',
      targetDate: new Date('2030-12-31'),
      status: MilestoneStatus.PENDING,
      successCriteria: ['50% renewable energy verified by independent audit', 'Grid stability maintained', 'Cost parity with fossil fuels']
    }
  })

  // Scenario 2: Shorter-term education transformation
  const eduVision = await prisma.visionStatement.create({
    data: {
      communityId: 'community-002',
      horizonYear: 2028,
      title: 'Digital Education Transformation',
      descriptionMarkdown: `# Digital Education Vision 2028

Transform our education system into a **personalized, technology-enabled learning ecosystem**.

## Goals
- Personalized learning for every student
- Equal access to quality education
- Teacher empowerment through technology
- Data-driven continuous improvement`,
      status: VisionStatus.ACTIVE,
      visibility: VisibilityLevel.COMMUNITY
    }
  })

  const eduPhase1 = await prisma.visionPhase.create({
    data: {
      visionId: eduVision.id,
      orderIndex: 1,
      name: 'Infrastructure & Training',
      horizonStart: 2025,
      horizonEnd: 2026,
      narrativeMarkdown: 'Build foundational infrastructure and train educators'
    }
  })

  await prisma.visionProject.createMany({
    data: [
      {
        phaseId: eduPhase1.id,
        name: 'Learning Management Platform',
        descriptionMarkdown: 'Deploy modern LMS across all schools',
        status: ProjectStatus.IN_PROGRESS,
        priority: ProjectPriority.CRITICAL,
        ownerRef: 'edu-tech-team',
        metaJson: { budget: 2000000 }
      },
      {
        phaseId: eduPhase1.id,
        name: 'Teacher Digital Skills Program',
        descriptionMarkdown: 'Comprehensive training for all educators',
        status: ProjectStatus.PLANNED,
        priority: ProjectPriority.HIGH,
        ownerRef: 'training-team',
        metaJson: { budget: 1000000, teachers: 5000 }
      }
    ]
  })

  // Create a template from the smart city vision
  await prisma.visionTemplate.create({
    data: {
      communityId: 'community-001',
      name: 'Smart City Transformation',
      description: 'A comprehensive template for cities embarking on smart city initiatives',
      category: 'smart-city',
      isPublic: true,
      createdBy: 'admin@example.com',
      usageCount: 12,
      templateData: {
        phases: 4,
        duration: '10 years',
        focus: ['sustainability', 'technology', 'community'],
        keyProjects: ['Platform', 'Energy', 'Mobility', 'Waste']
      }
    }
  })

  console.log('Enhanced seed completed successfully!')
  console.log(`Created:
- 2 visions (Smart City, Digital Education)
- 8 phases
- 10+ projects
- 3 milestones
- 1 comment
- 4 tags
- 1 template`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
