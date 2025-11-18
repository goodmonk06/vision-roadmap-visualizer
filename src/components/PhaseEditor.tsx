'use client'

import { useState } from 'react'

interface PhaseEditorProps {
  visionId: string
  onSubmit: (data: PhaseFormData) => Promise<void>
  initialData?: PhaseFormData
}

export interface PhaseFormData {
  name: string
  horizonStart: number
  horizonEnd: number
  narrativeMarkdown: string
  orderIndex?: number
}

export default function PhaseEditor({ visionId, onSubmit, initialData }: PhaseEditorProps) {
  const [formData, setFormData] = useState<PhaseFormData>(
    initialData || {
      name: '',
      horizonStart: new Date().getFullYear(),
      horizonEnd: new Date().getFullYear() + 2,
      narrativeMarkdown: ''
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
    <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-lg shadow-md p-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          Phase Name
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="horizonStart" className="block text-sm font-medium mb-2">
            Start Year
          </label>
          <input
            type="number"
            id="horizonStart"
            value={formData.horizonStart}
            onChange={(e) => setFormData({ ...formData, horizonStart: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        <div>
          <label htmlFor="horizonEnd" className="block text-sm font-medium mb-2">
            End Year
          </label>
          <input
            type="number"
            id="horizonEnd"
            value={formData.horizonEnd}
            onChange={(e) => setFormData({ ...formData, horizonEnd: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="narrative" className="block text-sm font-medium mb-2">
          Narrative (Markdown)
        </label>
        <textarea
          id="narrative"
          value={formData.narrativeMarkdown}
          onChange={(e) => setFormData({ ...formData, narrativeMarkdown: e.target.value })}
          rows={6}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Saving...' : 'Save Phase'}
      </button>
    </form>
  )
}
