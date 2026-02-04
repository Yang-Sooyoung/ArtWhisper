/**
 * Simple in-memory cache with TTL support
 * Used for caching processed images and audio files
 */

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

class Cache<T> {
  private store: Map<string, CacheEntry<T>> = new Map()
  private defaultTTL: number // in milliseconds

  constructor(defaultTTL: number = 3600000) {
    // Default 1 hour
    this.defaultTTL = defaultTTL
  }

  /**
   * Set a value in the cache
   */
  set(key: string, value: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl || this.defaultTTL)
    this.store.set(key, { value, expiresAt })
  }

  /**
   * Get a value from the cache
   */
  get(key: string): T | null {
    const entry = this.store.get(key)

    if (!entry) {
      return null
    }

    // Check if entry has expired
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }

    return entry.value
  }

  /**
   * Check if a key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.store.get(key)

    if (!entry) {
      return false
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return false
    }

    return true
  }

  /**
   * Delete a key from the cache
   */
  delete(key: string): boolean {
    return this.store.delete(key)
  }

  /**
   * Clear all entries from the cache
   */
  clear(): void {
    this.store.clear()
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.store.size
  }

  /**
   * Clean up expired entries
   */
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key)
      }
    }
  }
}

// Create cache instances for different data types
export const imageCache = new Cache<Buffer>(3600000) // 1 hour for images
export const audioCache = new Cache<string>(7200000) // 2 hours for audio URLs
export const narrativeCache = new Cache<string>(3600000) // 1 hour for narratives

// Periodic cleanup (every 30 minutes)
setInterval(() => {
  imageCache.cleanup()
  audioCache.cleanup()
  narrativeCache.cleanup()
}, 1800000)

export default Cache
