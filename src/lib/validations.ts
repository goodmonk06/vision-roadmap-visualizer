import { z } from 'zod'

// Vision Statement schemas
export const CreateVisionSchema = z.object({
  communityId: z.string().min(1, 'Community ID is required'),
  horizonYear: z.number().int().min(2020).max(2100),
  title: z.string().min(1, 'Title is required').max(200),
  descriptionMarkdown: z.string().min(1, 'Description is required')
})

export const UpdateVisionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().min(1).optional(),
  horizonYear: z.number().int().min(2020).max(2100).optional()
})

export const VisionQuerySchema = z.object({
  communityId: z.string().optional()
})

// Vision Phase schemas
export const CreatePhaseSchema = z.object({
  visionId: z.string().min(1, 'Vision ID is required'),
  name: z.string().min(1, 'Name is required').max(200),
  horizonStart: z.number().int().min(2020),
  horizonEnd: z.number().int().min(2020),
  narrativeMarkdown: z.string().min(1, 'Narrative is required'),
  orderIndex: z.number().int().min(1).optional()
}).refine(data => data.horizonEnd > data.horizonStart, {
  message: 'End year must be after start year',
  path: ['horizonEnd']
})

export const UpdatePhaseSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  horizonStart: z.number().int().min(2020).optional(),
  horizonEnd: z.number().int().min(2020).optional(),
  narrativeMarkdown: z.string().min(1).optional(),
  orderIndex: z.number().int().min(1).optional()
})

// Vision Project schemas
export const ProjectStatusEnum = z.enum(['IDEA', 'PLANNED', 'IN_PROGRESS', 'DONE'])

export const CreateProjectSchema = z.object({
  phaseId: z.string().min(1, 'Phase ID is required'),
  name: z.string().min(1, 'Name is required').max(200),
  descriptionMarkdown: z.string().min(1, 'Description is required'),
  status: ProjectStatusEnum.optional(),
  ownerRef: z.string().optional(),
  metaJson: z.record(z.any()).optional()
})

export const UpdateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().min(1).optional(),
  status: ProjectStatusEnum.optional(),
  ownerRef: z.string().nullable().optional(),
  metaJson: z.record(z.any()).nullable().optional()
})

// Type exports
export type CreateVisionInput = z.infer<typeof CreateVisionSchema>
export type UpdateVisionInput = z.infer<typeof UpdateVisionSchema>
export type CreatePhaseInput = z.infer<typeof CreatePhaseSchema>
export type UpdatePhaseInput = z.infer<typeof UpdatePhaseSchema>
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>

// Milestone schemas
export const CreateMilestoneSchema = z.object({
  visionId: z.string().optional(),
  phaseId: z.string().optional(),
  projectId: z.string().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  descriptionMarkdown: z.string().optional(),
  targetDate: z.string().datetime().or(z.date()),
  successCriteria: z.array(z.string()).optional(),
  metaJson: z.record(z.any()).optional()
})

export const UpdateMilestoneSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().optional(),
  targetDate: z.string().datetime().or(z.date()).optional(),
  completedAt: z.string().datetime().or(z.date()).nullable().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED']).optional(),
  successCriteria: z.array(z.string()).optional(),
  metaJson: z.record(z.any()).nullable().optional()
})

// Comment schemas
export const CreateCommentSchema = z.object({
  visionId: z.string().optional(),
  phaseId: z.string().optional(),
  projectId: z.string().optional(),
  milestoneId: z.string().optional(),
  parentCommentId: z.string().optional(),
  authorRef: z.string().min(1, 'Author is required'),
  contentMarkdown: z.string().min(1, 'Content is required'),
  mentions: z.array(z.string()).optional()
})

export const UpdateCommentSchema = z.object({
  contentMarkdown: z.string().min(1).optional(),
  mentions: z.array(z.string()).optional()
})

// Template schemas
export const CreateTemplateSchema = z.object({
  communityId: z.string().min(1),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  category: z.string().optional(),
  templateData: z.record(z.any()),
  isPublic: z.boolean().optional(),
  createdBy: z.string().min(1)
})

// Type exports
export type CreateMilestoneInput = z.infer<typeof CreateMilestoneSchema>
export type UpdateMilestoneInput = z.infer<typeof UpdateMilestoneSchema>
export type CreateCommentInput = z.infer<typeof CreateCommentSchema>
export type UpdateCommentInput = z.infer<typeof UpdateCommentSchema>
export type CreateTemplateInput = z.infer<typeof CreateTemplateSchema>
