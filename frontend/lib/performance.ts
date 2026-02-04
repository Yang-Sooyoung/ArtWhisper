/**
 * Performance monitoring utilities
 */

interface PerformanceMetric {
  name: string
  duration: number
  timestamp: number
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric[]> = new Map()
  private marks: Map<string, number> = new Map()

  /**
   * Start measuring a metric
   */
  mark(name: string): void {
    this.marks.set(name, performance.now())
  }

  /**
   * End measuring a metric and record it
   */
  measure(name: string): number {
    const startTime = this.marks.get(name)
    if (!startTime) {
      console.warn(`No mark found for ${name}`)
      return 0
    }

    const duration = performance.now() - startTime
    const metric: PerformanceMetric = {
      name,
      duration,
      timestamp: Date.now(),
    }

    if (!this.metrics.has(name)) {
      this.metrics.set(name, [])
    }

    this.metrics.get(name)!.push(metric)
    this.marks.delete(name)

    return duration
  }

  /**
   * Get average duration for a metric
   */
  getAverageDuration(name: string): number {
    const metrics = this.metrics.get(name)
    if (!metrics || metrics.length === 0) {
      return 0
    }

    const total = metrics.reduce((sum, m) => sum + m.duration, 0)
    return total / metrics.length
  }

  /**
   * Get all metrics for a name
   */
  getMetrics(name: string): PerformanceMetric[] {
    return this.metrics.get(name) || []
  }

  /**
   * Clear metrics
   */
  clear(name?: string): void {
    if (name) {
      this.metrics.delete(name)
    } else {
      this.metrics.clear()
    }
  }

  /**
   * Report metrics to console
   */
  report(): void {
    console.group('Performance Metrics')
    for (const [name, metrics] of this.metrics.entries()) {
      const avg = this.getAverageDuration(name)
      console.log(`${name}: ${avg.toFixed(2)}ms (${metrics.length} samples)`)
    }
    console.groupEnd()
  }
}

export const performanceMonitor = new PerformanceMonitor()

/**
 * Measure component render time
 */
export function measureRenderTime(componentName: string): void {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    performanceMonitor.mark(`render-${componentName}`)
  }
}

/**
 * Report render time
 */
export function reportRenderTime(componentName: string): void {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    const duration = performanceMonitor.measure(`render-${componentName}`)
    if (duration > 16) {
      // Warn if render takes longer than one frame (60fps)
      console.warn(`Slow render detected: ${componentName} took ${duration.toFixed(2)}ms`)
    }
  }
}

/**
 * Get Web Vitals metrics
 */
export function getWebVitals(): {
  fcp?: number
  lcp?: number
  fid?: number
  cls?: number
} {
  const vitals: any = {}

  if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
    try {
      // First Contentful Paint
      const paintEntries = performance.getEntriesByType('paint')
      const fcp = paintEntries.find((entry) => entry.name === 'first-contentful-paint')
      if (fcp) {
        vitals.fcp = fcp.startTime
      }

      // Largest Contentful Paint
      const lcpEntries = performance.getEntriesByType('largest-contentful-paint')
      if (lcpEntries.length > 0) {
        vitals.lcp = lcpEntries[lcpEntries.length - 1].startTime
      }

      // Cumulative Layout Shift
      const clsEntries = performance.getEntriesByType('layout-shift')
      let cls = 0
      for (const entry of clsEntries) {
        if (!(entry as any).hadRecentInput) {
          cls += (entry as any).value
        }
      }
      vitals.cls = cls
    } catch (error) {
      console.warn('Failed to get Web Vitals:', error)
    }
  }

  return vitals
}
