import { SessionData, ArtworkData, AudioGuideData, ToneType } from '../types/index'

/**
 * In-memory session store
 * In production, this would use Redis or a database
 */
class SessionManager {
  private sessions: Map<string, SessionData> = new Map()
  private sessionTimeout: number = 30 * 60 * 1000 // 30 minutes
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // Start cleanup interval
    this.startCleanupInterval()
  }

  /**
   * Create a new session with artwork data
   */
  createSession(artwork: ArtworkData): SessionData {
    const session: SessionData = {
      sessionId: artwork.sessionId,
      artwork,
      audioGuide: {} as AudioGuideData, // Will be populated later
      userPreferences: {
        preferredTone: 'curator',
      },
      createdAt: new Date().toISOString(),
    }

    this.sessions.set(session.sessionId, session)
    return session
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): SessionData | null {
    return this.sessions.get(sessionId) || null
  }

  /**
   * Update session with audio guide data
   */
  updateSessionAudioGuide(sessionId: string, audioGuide: AudioGuideData): SessionData {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`)
    }

    session.audioGuide = audioGuide
    this.sessions.set(sessionId, session)
    return session
  }

  /**
   * Update user preferences (tone selection)
   */
  updateUserPreferences(sessionId: string, tone: ToneType): SessionData {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`)
    }

    session.userPreferences.preferredTone = tone
    this.sessions.set(sessionId, session)
    return session
  }

  /**
   * Mark session as completed
   */
  completeSession(sessionId: string): SessionData {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`)
    }

    session.completedAt = new Date().toISOString()
    this.sessions.set(sessionId, session)
    return session
  }

  /**
   * Delete session
   */
  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId)
  }

  /**
   * Get all active sessions (for monitoring)
   */
  getActiveSessions(): SessionData[] {
    return Array.from(this.sessions.values())
  }

  /**
   * Get session count
   */
  getSessionCount(): number {
    return this.sessions.size
  }

  /**
   * Start cleanup interval to remove expired sessions
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now()
      const expiredSessions: string[] = []

      for (const [sessionId, session] of this.sessions.entries()) {
        const createdTime = new Date(session.createdAt).getTime()
        if (now - createdTime > this.sessionTimeout) {
          expiredSessions.push(sessionId)
        }
      }

      // Delete expired sessions
      for (const sessionId of expiredSessions) {
        this.sessions.delete(sessionId)
        console.log(`Cleaned up expired session: ${sessionId}`)
      }
    }, 5 * 60 * 1000) // Run cleanup every 5 minutes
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
   * Destroy the session manager
   */
  destroy(): void {
    this.stopCleanupInterval()
    this.sessions.clear()
  }
}

// Export singleton instance
export const sessionManager = new SessionManager()
