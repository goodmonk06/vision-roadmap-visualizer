'use client'

import { VisionStatement, VisionPhase, VisionProject } from '@prisma/client'
import ReactMarkdown from 'react-markdown'

type VisionWithDetails = VisionStatement & {
  phases: (VisionPhase & {
    projects: VisionProject[]
  })[]
}

interface TimelineViewProps {
  vision: VisionWithDetails
}

const statusColors = {
  IDEA: 'bg-gray-200 text-gray-800',
  PLANNED: 'bg-blue-200 text-blue-800',
  IN_PROGRESS: 'bg-yellow-200 text-yellow-800',
  DONE: 'bg-green-200 text-green-800'
}

const statusLabels = {
  IDEA: 'Idea',
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done'
}

export default function TimelineView({ vision }: TimelineViewProps) {
  const allYears = vision.phases.flatMap(p => [p.horizonStart, p.horizonEnd])
  const minYear = Math.min(...allYears)
  const maxYear = Math.max(...allYears)
  const yearRange = maxYear - minYear

  return (
    <div className="space-y-8">
      {/* Vision Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-2">{vision.title}</h1>
        <p className="text-gray-600 mb-4">Target: {vision.horizonYear}</p>
        <div className="prose max-w-none">
          <ReactMarkdown>{vision.descriptionMarkdown}</ReactMarkdown>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">Roadmap Timeline</h2>

        {/* Year axis */}
        <div className="mb-8 flex justify-between text-sm text-gray-600 px-4">
          {Array.from({ length: yearRange + 1 }, (_, i) => minYear + i).map(year => (
            <div key={year} className="text-center">
              {year}
            </div>
          ))}
        </div>

        {/* Phases as swimlanes */}
        <div className="space-y-6">
          {vision.phases.map((phase) => {
            const phaseStart = ((phase.horizonStart - minYear) / yearRange) * 100
            const phaseWidth = ((phase.horizonEnd - phase.horizonStart) / yearRange) * 100

            return (
              <div key={phase.id} className="relative">
                {/* Phase bar */}
                <div className="relative h-20 bg-gray-50 rounded-lg mb-2">
                  <div
                    className="absolute h-full bg-gradient-to-r from-primary to-secondary rounded-lg opacity-80 flex items-center px-4"
                    style={{
                      left: `${phaseStart}%`,
                      width: `${phaseWidth}%`
                    }}
                  >
                    <div className="text-white font-semibold">
                      <div>{phase.name}</div>
                      <div className="text-xs opacity-90">
                        {phase.horizonStart} - {phase.horizonEnd}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phase details */}
                <div className="ml-4 mb-4">
                  <div className="prose prose-sm max-w-none mb-4">
                    <ReactMarkdown>{phase.narrativeMarkdown}</ReactMarkdown>
                  </div>

                  {/* Projects */}
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {phase.projects.map((project) => (
                      <div
                        key={project.id}
                        className="border rounded-lg p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-sm">{project.name}</h4>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              statusColors[project.status]
                            }`}
                          >
                            {statusLabels[project.status]}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 line-clamp-2">
                          {project.descriptionMarkdown.split('\n')[0]}
                        </div>
                        {project.ownerRef && (
                          <div className="text-xs text-gray-500 mt-2">
                            Owner: {project.ownerRef}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Project Status Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Project Status Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(statusLabels).map(([status, label]) => {
            const count = vision.phases.reduce(
              (acc, phase) =>
                acc + phase.projects.filter((p) => p.status === status).length,
              0
            )
            return (
              <div key={status} className="text-center p-4 border rounded-lg">
                <div className="text-3xl font-bold mb-2">{count}</div>
                <div className="text-sm text-gray-600">{label}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
