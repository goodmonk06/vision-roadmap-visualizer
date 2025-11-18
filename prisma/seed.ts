import { PrismaClient, ProjectStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Clean up existing data
  await prisma.visionProject.deleteMany()
  await prisma.visionPhase.deleteMany()
  await prisma.visionStatement.deleteMany()

  // Create a comprehensive 10-year vision
  const vision = await prisma.visionStatement.create({
    data: {
      communityId: 'community-001',
      horizonYear: 2035,
      title: 'Sustainable Smart City Initiative',
      descriptionMarkdown: `# Vision 2035

Our vision is to transform our city into a **leading sustainable smart city** by 2035.

## Key Pillars

1. **Carbon Neutral Operations** - Achieve net-zero carbon emissions
2. **Smart Infrastructure** - IoT-enabled city services
3. **Community Engagement** - Technology-empowered citizens
4. **Economic Growth** - Green technology hub

This roadmap outlines our journey from 2025 to 2035, broken into strategic phases with concrete projects.`,
      phases: {
        create: [
          {
            orderIndex: 1,
            name: 'Foundation Phase',
            horizonStart: 2025,
            horizonEnd: 2027,
            narrativeMarkdown: `## Foundation Phase (2025-2027)

Establish the **core infrastructure** and governance frameworks needed for our transformation.

### Key Outcomes
- Smart city platform architecture designed
- Initial pilot programs launched
- Stakeholder alignment achieved
- Baseline metrics established`,
            projects: {
              create: [
                {
                  name: 'Smart City Platform Architecture',
                  descriptionMarkdown: `Design and build the core platform that will power all smart city services.

**Scope:**
- Cloud infrastructure design
- IoT sensor network planning
- Data governance framework
- API-first architecture`,
                  status: ProjectStatus.DONE,
                  ownerRef: 'tech-team-001',
                  metaJson: {
                    budget: 2500000,
                    priority: 'critical',
                    tags: ['infrastructure', 'platform']
                  }
                },
                {
                  name: 'Renewable Energy Assessment',
                  descriptionMarkdown: `Comprehensive assessment of renewable energy potential across the city.

**Deliverables:**
- Solar potential mapping
- Wind energy feasibility study
- Geothermal opportunities
- Implementation roadmap`,
                  status: ProjectStatus.IN_PROGRESS,
                  ownerRef: 'sustainability-team',
                  metaJson: {
                    budget: 500000,
                    priority: 'high',
                    tags: ['sustainability', 'energy']
                  }
                },
                {
                  name: 'Citizen Engagement Portal',
                  descriptionMarkdown: `Launch a digital platform for citizens to engage with city services and provide feedback.

**Features:**
- Service request tracking
- Community forums
- Vote on city initiatives
- Real-time city data dashboards`,
                  status: ProjectStatus.PLANNED,
                  ownerRef: 'engagement-team',
                  metaJson: {
                    budget: 800000,
                    priority: 'medium',
                    tags: ['engagement', 'digital']
                  }
                }
              ]
            }
          },
          {
            orderIndex: 2,
            name: 'Acceleration Phase',
            horizonStart: 2027,
            horizonEnd: 2030,
            narrativeMarkdown: `## Acceleration Phase (2027-2030)

Scale successful pilots and **accelerate deployment** across the city.

### Key Outcomes
- City-wide IoT sensor deployment
- 50% renewable energy transition
- Smart mobility system operational
- Digital twin of city infrastructure`,
            projects: {
              create: [
                {
                  name: 'Smart Traffic Management System',
                  descriptionMarkdown: `AI-powered traffic management to reduce congestion and emissions.

**Components:**
- Adaptive traffic signals
- Real-time routing optimization
- Public transit integration
- Parking space management`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'transport-team',
                  metaJson: {
                    budget: 5000000,
                    priority: 'high',
                    tags: ['mobility', 'ai', 'sustainability']
                  }
                },
                {
                  name: 'Distributed Solar Grid',
                  descriptionMarkdown: `Deploy solar panels on public buildings and create a distributed energy grid.

**Targets:**
- 10,000 solar installations
- 100 MW capacity
- Grid storage systems
- P2P energy trading platform`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'energy-team',
                  metaJson: {
                    budget: 15000000,
                    priority: 'critical',
                    tags: ['solar', 'energy', 'sustainability']
                  }
                },
                {
                  name: 'Waste-to-Energy Facilities',
                  descriptionMarkdown: `Convert municipal waste into clean energy while reducing landfill dependency.

**Scope:**
- 3 waste-to-energy plants
- Smart waste collection
- Recycling optimization
- Circular economy programs`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'sustainability-team',
                  metaJson: {
                    budget: 20000000,
                    priority: 'high',
                    tags: ['waste', 'energy', 'circular-economy']
                  }
                },
                {
                  name: 'Urban Digital Twin',
                  descriptionMarkdown: `Create a comprehensive digital twin of city infrastructure for planning and optimization.

**Features:**
- Real-time 3D city model
- Predictive analytics
- Scenario simulation
- Infrastructure monitoring`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'tech-team-002',
                  metaJson: {
                    budget: 8000000,
                    priority: 'medium',
                    tags: ['digital-twin', 'ai', 'infrastructure']
                  }
                }
              ]
            }
          },
          {
            orderIndex: 3,
            name: 'Transformation Phase',
            horizonStart: 2030,
            horizonEnd: 2033,
            narrativeMarkdown: `## Transformation Phase (2030-2033)

Achieve **fundamental transformation** of city operations and citizen experience.

### Key Outcomes
- 80% renewable energy
- Carbon-neutral public services
- AI-driven predictive city management
- Leading innovation hub for green tech`,
            projects: {
              create: [
                {
                  name: 'Green Tech Innovation Hub',
                  descriptionMarkdown: `Establish a world-class hub for green technology startups and research.

**Components:**
- Incubator & accelerator programs
- Research partnerships
- Venture funding
- International collaboration`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'economic-dev-team',
                  metaJson: {
                    budget: 12000000,
                    priority: 'high',
                    tags: ['innovation', 'economic-development', 'greentech']
                  }
                },
                {
                  name: 'Carbon Capture & Storage',
                  descriptionMarkdown: `Deploy carbon capture technology to offset remaining emissions.

**Targets:**
- 100,000 tons CO2/year capture
- Urban forestry expansion
- Green building mandates
- Carbon offset programs`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'climate-team',
                  metaJson: {
                    budget: 10000000,
                    priority: 'critical',
                    tags: ['carbon', 'climate', 'sustainability']
                  }
                },
                {
                  name: 'Autonomous Public Transit',
                  descriptionMarkdown: `Launch autonomous electric bus and shuttle services.

**Features:**
- Electric autonomous buses
- On-demand routing
- Integration with existing transit
- Accessibility focus`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'transport-team',
                  metaJson: {
                    budget: 25000000,
                    priority: 'high',
                    tags: ['autonomous', 'transit', 'electric']
                  }
                }
              ]
            }
          },
          {
            orderIndex: 4,
            name: 'Leadership Phase',
            horizonStart: 2033,
            horizonEnd: 2035,
            narrativeMarkdown: `## Leadership Phase (2033-2035)

Establish the city as a **global leader** in sustainable smart city innovation.

### Key Outcomes
- 100% carbon neutral achieved
- Model replicated in 10+ cities
- Economic growth from green tech sector
- International smart city standards leadership`,
            projects: {
              create: [
                {
                  name: 'Global Smart City Network',
                  descriptionMarkdown: `Lead an international network sharing best practices and technology.

**Activities:**
- Annual smart city summit
- Open-source platform sharing
- Technical assistance programs
- Policy framework development`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'international-team',
                  metaJson: {
                    budget: 3000000,
                    priority: 'medium',
                    tags: ['international', 'network', 'knowledge-sharing']
                  }
                },
                {
                  name: 'Zero-Emission Mandate',
                  descriptionMarkdown: `Achieve and maintain 100% carbon neutral operations.

**Final Mile:**
- Remaining emissions offset
- Continuous monitoring
- Adaptive policies
- Certification & verification`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'climate-team',
                  metaJson: {
                    budget: 5000000,
                    priority: 'critical',
                    tags: ['carbon-neutral', 'certification', 'milestone']
                  }
                }
              ]
            }
          }
        ]
      }
    }
  })

  // Create another example vision for a different community
  await prisma.visionStatement.create({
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
      phases: {
        create: [
          {
            orderIndex: 1,
            name: 'Infrastructure & Training',
            horizonStart: 2025,
            horizonEnd: 2026,
            narrativeMarkdown: `Build foundational infrastructure and train educators.`,
            projects: {
              create: [
                {
                  name: 'Learning Management Platform',
                  descriptionMarkdown: `Deploy modern LMS across all schools.`,
                  status: ProjectStatus.IN_PROGRESS,
                  ownerRef: 'edu-tech-team',
                  metaJson: { budget: 2000000, priority: 'critical' }
                },
                {
                  name: 'Teacher Digital Skills Program',
                  descriptionMarkdown: `Comprehensive training for all educators.`,
                  status: ProjectStatus.PLANNED,
                  ownerRef: 'training-team',
                  metaJson: { budget: 1000000, priority: 'high' }
                }
              ]
            }
          },
          {
            orderIndex: 2,
            name: 'Personalization & Scale',
            horizonStart: 2026,
            horizonEnd: 2028,
            narrativeMarkdown: `Scale personalized learning and achieve full digital transformation.`,
            projects: {
              create: [
                {
                  name: 'AI-Powered Learning Paths',
                  descriptionMarkdown: `Adaptive learning powered by AI for each student.`,
                  status: ProjectStatus.IDEA,
                  ownerRef: 'ai-team',
                  metaJson: { budget: 3000000, priority: 'high' }
                }
              ]
            }
          }
        ]
      }
    }
  })

  console.log('Seed completed successfully!')
  console.log(`Created vision: ${vision.title}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
