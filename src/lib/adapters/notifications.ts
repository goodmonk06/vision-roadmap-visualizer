/**
 * Notification Adapter Interface
 * Allows plugging different notification systems (Email, Slack, Webhooks, etc.)
 */

export interface NotificationPayload {
  title: string
  message: string
  recipient: string
  metadata?: Record<string, any>
  priority?: 'low' | 'medium' | 'high'
}

export interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>
  sendBatch(payloads: NotificationPayload[]): Promise<void>
}

/**
 * In-memory notification adapter (default implementation)
 */
export class InMemoryNotificationAdapter implements INotificationAdapter {
  private notifications: NotificationPayload[] = []

  async send(payload: NotificationPayload): Promise<void> {
    this.notifications.push(payload)
    console.log('[Notification]', payload.title, '->', payload.recipient)
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    for (const payload of payloads) {
      await this.send(payload)
    }
  }

  getAll(): NotificationPayload[] {
    return this.notifications
  }

  clear(): void {
    this.notifications = []
  }
}

/**
 * Email notification adapter (stub implementation)
 */
export class EmailNotificationAdapter implements INotificationAdapter {
  constructor(private config: { from: string; smtpHost?: string }) {}

  async send(payload: NotificationPayload): Promise<void> {
    // TODO: Implement actual email sending
    console.log(`[Email] Sending to ${payload.recipient}:`, payload.title)
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    // TODO: Implement batch email sending
    console.log(`[Email] Sending ${payloads.length} emails`)
  }
}

/**
 * Webhook notification adapter (stub implementation)
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<void> {
    // TODO: Implement actual webhook call
    console.log(`[Webhook] POST ${this.webhookUrl}:`, payload.title)
  }

  async sendBatch(payloads: NotificationPayload[]): Promise<void> {
    // TODO: Implement batch webhook calls
    console.log(`[Webhook] Sending ${payloads.length} notifications`)
  }
}

// Global notification adapter instance
let notificationAdapter: INotificationAdapter = new InMemoryNotificationAdapter()

export function setNotificationAdapter(adapter: INotificationAdapter) {
  notificationAdapter = adapter
}

export function getNotificationAdapter(): INotificationAdapter {
  return notificationAdapter
}
