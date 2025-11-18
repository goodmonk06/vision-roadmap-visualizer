'use client'

import { useState } from 'react'
import { ProjectStatus } from '@prisma/client'

interface ProjectEditorProps {
  phaseId: string
  onSubmit: (data: ProjectFormData) => Promise<void>
  initialData?: ProjectFormData
}

export interface ProjectFormData {
  name: string
  descriptionMarkdown: string
  status: ProjectStatus
  ownerRef?: string
  metaJson?: any
}

export default function ProjectEditor({ phaseId, onSubmit, initialData }: ProjectEditorProps) {
  const [formData, setFormData] = useState<ProjectFormData>(
    initialData || {
      name: '',
      descriptionMarkdown: '',
      status: ProjectStatus.IDEA,
      ownerRef: '',
      metaJson: {}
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
          Project Name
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

      <div>
        <label htmlFor="status" className="block text-sm font-medium mb-2">
          Status
        </label>
        <select
          id="status"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="IDEA">Idea</option>
          <option value="PLANNED">Planned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      <div>
        <label htmlFor="ownerRef" className="block text-sm font-medium mb-2">
          Owner Reference (Optional)
        </label>
        <input
          type="text"
          id="ownerRef"
          value={formData.ownerRef || ''}
          onChange={(e) => setFormData({ ...formData, ownerRef: e.target.value })}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="team-name or user-id"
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
          rows={8}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Saving...' : 'Save Project'}
      </button>
    </form>
  )
}
