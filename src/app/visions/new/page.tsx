'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import VisionEditor, { VisionFormData } from '@/components/VisionEditor'

export default function NewVisionPage() {
  const router = useRouter()

  const handleSubmit = async (data: VisionFormData) => {
    const response = await fetch('/api/visions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (response.ok) {
      const vision = await response.json()
      router.push(`/visions/${vision.id}`)
    } else {
      alert('Failed to create vision')
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link
            href="/visions"
            className="text-primary hover:underline mb-4 inline-block"
          >
            ← Back to Visions
          </Link>
        </div>

        <h1 className="text-4xl font-bold mb-8">Create New Vision</h1>

        <VisionEditor onSubmit={handleSubmit} />
      </div>
    </main>
  )
}
