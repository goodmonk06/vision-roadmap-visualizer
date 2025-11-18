/**
 * Domain Event System
 * Provides a typed event bus for domain events
 */

import { createLogger } from './logger'

const logger = createLogger('events')

// Event types
export type DomainEventType =
  | 'vision.created'
  | 'vision.updated'
  | 'vision.deleted'
  | 'vision.archived'
  | 'phase.created'
  | 'phase.updated'
  | 'phase.deleted'
  | 'project.created'
  | 'project.updated'
  | 'project.deleted'
  | 'project.status_changed'
  | 'milestone.created'
  | 'milestone.completed'
  | 'milestone.missed'
  | 'comment.created'
  | 'comment.mentioned'

export interface DomainEvent<T = any> {
  type: DomainEventType
  entityType: 'vision' | 'phase' | 'project' | 'milestone' | 'comment'
  entityId: string
  actorRef?: string
  payload: T
  timestamp: Date
  metadata?: Record<string, any>
}

export type EventHandler<T = any> = (event: DomainEvent<T>) => Promise<void> | void

class EventBus {
  private handlers: Map<DomainEventType, EventHandler[]> = new Map()

  /**
   * Subscribe to an event type
   */
  on<T = any>(eventType: DomainEventType, handler: EventHandler<T>): void {
    const existing = this.handlers.get(eventType) || []
    this.handlers.set(eventType, [...existing, handler as EventHandler])
    logger.debug({ eventType }, 'Event handler registered')
  }

  /**
   * Unsubscribe from an event type
   */
  off(eventType: DomainEventType, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) || []
    const filtered = existing.filter(h => h !== handler)
    this.handlers.set(eventType, filtered)
  }

  /**
   * Emit an event to all subscribers
   */
  async emit<T = any>(event: DomainEvent<T>): Promise<void> {
    const handlers = this.handlers.get(event.type) || []

    logger.info(
      {
        type: event.type,
        entityType: event.entityType,
        entityId: event.entityId,
        handlerCount: handlers.length
      },
      'Event emitted'
    )

    for (const handler of handlers) {
      try {
        await handler(event)
      } catch (error) {
        logger.error(
          { error, eventType: event.type, entityId: event.entityId },
          'Event handler error'
        )
      }
    }
  }

  /**
   * Get all registered event types
   */
  getEventTypes(): DomainEventType[] {
    return Array.from(this.handlers.keys())
  }

  /**
   * Clear all handlers (mainly for testing)
   */
  clearAll(): void {
    this.handlers.clear()
  }
}

// Global event bus instance
export const eventBus = new EventBus()

// Helper to create events
export function createEvent<T>(
  type: DomainEventType,
  entityType: DomainEvent['entityType'],
  entityId: string,
  payload: T,
  actorRef?: string,
  metadata?: Record<string, any>
): DomainEvent<T> {
  return {
    type,
    entityType,
    entityId,
    actorRef,
    payload,
    timestamp: new Date(),
    metadata
  }
}

// Example event handlers (can be extended)
eventBus.on('project.status_changed', async (event) => {
  const { from, to } = event.payload as { from: string; to: string }
  logger.info(
    { projectId: event.entityId, from, to },
    'Project status changed'
  )
  // Could trigger notifications here
})

eventBus.on('milestone.completed', async (event) => {
  logger.info({ milestoneId: event.entityId }, 'Milestone completed')
  // Could trigger notifications or analytics here
})

eventBus.on('comment.mentioned', async (event) => {
  const { mentions } = event.payload as { mentions: string[] }
  logger.info(
    { commentId: event.entityId, mentions },
    'Users mentioned in comment'
  )
  // Could trigger @mention notifications here
})
