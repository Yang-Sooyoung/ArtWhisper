import { Request, Response, NextFunction } from 'express'
import { config } from '../config/env'

interface RateLimitEntry {
  count: number
  resetTime: number
}

/**
 * Simple in-memory rate limiter
 * In production, use Redis for distributed rate limiting
 */
class RateLimiter {
  private requests: Map<string, RateLimitEntry> = new Map()
  private windowMs: number
  private maxRequests: number
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor(windowMs: number = config.RATE_LIMIT_WINDOW_MS, maxRequests: number = config.RATE_LIMIT_MAX_REQUESTS) {
    this.windowMs = windowMs
    this.maxRequests = maxRequests
    this.startCleanupInterval()
  }

  /**
   * Get client identifier from request
   */
  private getClientId(req: Request): string {
    // Use IP address as client identifier
    return (req.ip || req.socket.remoteAddress || 'unknown').toString()
  }

  /**
   * Check if request is allowed
   */
  isAllowed(req: Request): boolean {
    const clientId = this.getClientId(req)
    const now = Date.now()

    const entry = this.requests.get(clientId)

    // If no entry exists or window has expired, create new entry
    if (!entry || now > entry.resetTime) {
      this.requests.set(clientId, {
        count: 1,
        resetTime: now + this.windowMs,
      })
      return true
    }

    // Check if limit exceeded
    if (entry.count >= this.maxRequests) {
      return false
    }

    // Increment count
    entry.count++
    return true
  }

  /**
   * Get remaining requests for client
   */
  getRemaining(req: Request): number {
    const clientId = this.getClientId(req)
    const entry = this.requests.get(clientId)

    if (!entry) {
      return this.maxRequests
    }

    const now = Date.now()
    if (now > entry.resetTime) {
      return this.maxRequests
    }

    return Math.max(0, this.maxRequests - entry.count)
  }

  /**
   * Get reset time for client
   */
  getResetTime(req: Request): number {
    const clientId = this.getClientId(req)
    const entry = this.requests.get(clientId)

    if (!entry) {
      return Date.now() + this.windowMs
    }

    return entry.resetTime
  }

  /**
   * Start cleanup interval to remove old entries
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now()
      const entriesToDelete: string[] = []

      for (const [clientId, entry] of this.requests.entries()) {
        if (now > entry.resetTime) {
          entriesToDelete.push(clientId)
        }
      }

      for (const clientId of entriesToDelete) {
        this.requests.delete(clientId)
      }
    }, 60 * 1000) // Cleanup every minute
  }

  /**
   * Stop cleanup interval
   */
  stopCleanupInterval(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
  }

  /**
   * Reset all limits
   */
  reset(): void {
    this.requests.clear()
  }

  /**
   * Destroy the rate limiter
   */
  destroy(): void {
    this.stopCleanupInterval()
    this.requests.clear()
  }
}

// Create rate limiter instances for different endpoints
export const generalLimiter = new RateLimiter(config.RATE_LIMIT_WINDOW_MS, config.RATE_LIMIT_MAX_REQUESTS)
export const recognitionLimiter = new RateLimiter(config.RATE_LIMIT_WINDOW_MS, Math.ceil(config.RATE_LIMIT_MAX_REQUESTS / 2)) // Stricter for recognition
export const audioGenerationLimiter = new RateLimiter(config.RATE_LIMIT_WINDOW_MS, Math.ceil(config.RATE_LIMIT_MAX_REQUESTS / 2)) // Stricter for audio generation

/**
 * Express middleware for rate limiting
 */
export function createRateLimitMiddleware(limiter: RateLimiter) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!limiter.isAllowed(req)) {
      const resetTime = limiter.getResetTime(req)
      const retryAfter = Math.ceil((resetTime - Date.now()) / 1000)

      res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        retryAfter,
      })
      res.set('Retry-After', retryAfter.toString())
      return
    }

    // Add rate limit info to response headers
    const remaining = limiter.getRemaining(req)
    const resetTime = limiter.getResetTime(req)

    res.set('X-RateLimit-Limit', config.RATE_LIMIT_MAX_REQUESTS.toString())
    res.set('X-RateLimit-Remaining', remaining.toString())
    res.set('X-RateLimit-Reset', resetTime.toString())

    next()
  }
}
