import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export default async function VisionsPage() {
  const visions = await prisma.visionStatement.findMany({
    include: {
      phases: {
        include: {
          projects: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Vision Statements</h1>
            <p className="text-gray-600">Long-term vision roadmaps for your community</p>
          </div>
          <Link
            href="/visions/new"
            className="bg-primary text-white px-6 py-3 rounded-md hover:bg-blue-600"
          >
            Create New Vision
          </Link>
        </div>

        {visions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-600 mb-4">No vision statements yet</p>
            <Link
              href="/visions/new"
              className="text-primary hover:underline"
            >
              Create your first vision statement
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visions.map((vision) => {
              const totalProjects = vision.phases.reduce(
                (acc, phase) => acc + phase.projects.length,
                0
              )
              return (
                <Link
                  key={vision.id}
                  href={`/visions/${vision.id}`}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <h2 className="text-2xl font-semibold mb-2">{vision.title}</h2>
                  <p className="text-gray-600 mb-4">Target: {vision.horizonYear}</p>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>{vision.phases.length} phases</span>
                    <span>{totalProjects} projects</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    Created {new Date(vision.createdAt).toLocaleDateString()}
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
