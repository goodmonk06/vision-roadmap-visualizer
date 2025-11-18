'use client'

import { useState } from 'react'

interface VisionEditorProps {
  onSubmit: (data: VisionFormData) => Promise<void>
  initialData?: VisionFormData
}

export interface VisionFormData {
  communityId: string
  horizonYear: number
  title: string
  descriptionMarkdown: string
}

export default function VisionEditor({ onSubmit, initialData }: VisionEditorProps) {
  const [formData, setFormData] = useState<VisionFormData>(
    initialData || {
      communityId: '',
      horizonYear: new Date().getFullYear() + 10,
      title: '',
      descriptionMarkdown: ''
    }
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit(formData)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg shadow-md p-6">
      <div>
        <label htmlFor="communityId" className="block text-sm font-medium mb-2">
          Community ID
        </label>
        <input
          type="text"
          id="communityId"
          value={formData.communityId}
          onChange={(e) => setFormData({ ...formData, communityId: e.target.value })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          required
        />
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-2">
          Vision Title
        </label>
        <input
          type="text"
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          required
        />
      </div>

      <div>
        <label htmlFor="horizonYear" className="block text-sm font-medium mb-2">
          Target Year
        </label>
        <input
          type="number"
          id="horizonYear"
          value={formData.horizonYear}
          onChange={(e) => setFormData({ ...formData, horizonYear: parseInt(e.target.value) })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-2">
          Description (Markdown)
        </label>
        <textarea
          id="description"
          value={formData.descriptionMarkdown}
          onChange={(e) => setFormData({ ...formData, descriptionMarkdown: e.target.value })}
          rows={10}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Saving...' : 'Save Vision'}
      </button>
    </form>
  )
}
