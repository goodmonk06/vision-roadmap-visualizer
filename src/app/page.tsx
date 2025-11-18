import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Vision Roadmap Visualizer</h1>
        <p className="text-lg text-gray-600 mb-8">
          Capture long-term vision, phases, and projects. Render them in timelines & swimlanes.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/visions"
            className="p-6 border rounded-lg hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-2">Vision Statements</h2>
            <p className="text-gray-600">
              View and manage your long-term vision statements
            </p>
          </Link>

          <Link
            href="/timeline"
            className="p-6 border rounded-lg hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-2">Timeline View</h2>
            <p className="text-gray-600">
              Visualize your roadmap in an interactive timeline
            </p>
          </Link>
        </div>
      </div>
    </main>
  )
}
