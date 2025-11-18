import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import TimelineView from '@/components/TimelineView'

export default async function VisionDetailPage({
  params
}: {
  params: { id: string }
}) {
  const vision = await prisma.visionStatement.findUnique({
    where: { id: params.id },
    include: {
      phases: {
        orderBy: { orderIndex: 'asc' },
        include: {
          projects: {
            orderBy: { createdAt: 'desc' }
          }
        }
      }
    }
  })

  if (!vision) {
    notFound()
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link
            href="/visions"
            className="text-primary hover:underline mb-4 inline-block"
          >
            ← Back to Visions
          </Link>
        </div>

        <TimelineView vision={vision} />

        <div className="mt-8 flex gap-4">
          <Link
            href={`/visions/${vision.id}/edit`}
            className="bg-primary text-white px-6 py-3 rounded-md hover:bg-blue-600"
          >
            Edit Vision
          </Link>
          <Link
            href={`/phases/new?visionId=${vision.id}`}
            className="bg-secondary text-white px-6 py-3 rounded-md hover:bg-purple-600"
          >
            Add Phase
          </Link>
        </div>
      </div>
    </main>
  )
}
