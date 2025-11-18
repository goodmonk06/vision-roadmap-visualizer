import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import TimelineView from '@/components/TimelineView'

export default async function TimelinePage() {
  const visions = await prisma.visionStatement.findMany({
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

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link
            href="/"
            className="text-primary hover:underline mb-4 inline-block"
          >
            ← Back to Home
          </Link>
        </div>

        <h1 className="text-4xl font-bold mb-8">Timeline View</h1>

        {visions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-600 mb-4">No vision statements to display</p>
            <Link
              href="/visions/new"
              className="text-primary hover:underline"
            >
              Create your first vision statement
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {visions.map((vision) => (
              <div key={vision.id}>
                <TimelineView vision={vision} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
