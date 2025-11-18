import { createLogger } from './logger'

const logger = createLogger('metrics')

interface MetricLabels {
  [key: string]: string | number
}

class MetricsCollector {
  private counters: Map<string, number> = new Map()
  private histograms: Map<string, number[]> = new Map()

  recordCounter(name: string, value: number = 1, labels?: MetricLabels) {
    const key = this.buildKey(name, labels)
    const current = this.counters.get(key) || 0
    this.counters.set(key, current + value)
    logger.debug({ metric: name, value, labels }, 'Counter recorded')
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels) {
    const key = this.buildKey(name, labels)
    const values = this.histograms.get(key) || []
    values.push(value)
    this.histograms.set(key, values)
    logger.debug({ metric: name, value, labels }, 'Histogram recorded')
  }

  recordTiming(name: string, startTime: number, labels?: MetricLabels) {
    const duration = Date.now() - startTime
    this.recordHistogram(name, duration, labels)
  }

  getCounter(name: string, labels?: MetricLabels): number {
    const key = this.buildKey(name, labels)
    return this.counters.get(key) || 0
  }

  getHistogram(name: string, labels?: MetricLabels): number[] {
    const key = this.buildKey(name, labels)
    return this.histograms.get(key) || []
  }

  reset() {
    this.counters.clear()
    this.histograms.clear()
  }

  private buildKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',')
    return `${name}{${labelStr}}`
  }
}

export const metrics = new MetricsCollector()

// Helper for timing async operations
export async function withTiming<T>(
  name: string,
  fn: () => Promise<T>,
  labels?: MetricLabels
): Promise<T> {
  const start = Date.now()
  try {
    const result = await fn()
    metrics.recordTiming(name, start, { ...labels, status: 'success' })
    return result
  } catch (error) {
    metrics.recordTiming(name, start, { ...labels, status: 'error' })
    throw error
  }
}
