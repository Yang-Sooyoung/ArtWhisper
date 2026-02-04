import { sessionManager } from '../sessionManager'
import { ArtworkData } from '../../types/index'

describe('Session Manager', () => {
  const mockArtwork: ArtworkData = {
    sessionId: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Test Artwork',
    artist: 'Test Artist',
    year: '2024',
    type: 'painting',
    description: 'A test artwork',
    imageUrl: 'http://example.com/image.jpg',
    confidence: 0.95,
    extractedText: 'Test Artwork by Test Artist 2024',
  }

  beforeEach(() => {
    // Clear sessions before each test
    sessionManager.destroy()
  })

  afterAll(() => {
    sessionManager.destroy()
  })

  describe('createSession', () => {
    it('should create a new session with artwork data', () => {
      const session = sessionManager.createSession(mockArtwork)

      expect(session.sessionId).toBe(mockArtwork.sessionId)
      expect(session.artwork).toEqual(mockArtwork)
      expect(session.userPreferences.preferredTone).toBe('curator')
      expect(session.createdAt).toBeDefined()
      expect(session.completedAt).toBeUndefined()
    })

    it('should store session in memory', () => {
      sessionManager.createSession(mockArtwork)
      const retrieved = sessionManager.getSession(mockArtwork.sessionId)

      expect(retrieved).toBeDefined()
      expect(retrieved?.artwork.title).toBe(mockArtwork.title)
    })
  })

  describe('getSession', () => {
    it('should return null for non-existent session', () => {
      const session = sessionManager.getSession('non-existent-id')
      expect(session).toBeNull()
    })

    it('should return session if it exists', () => {
      sessionManager.createSession(mockArtwork)
      const session = sessionManager.getSession(mockArtwork.sessionId)

      expect(session).toBeDefined()
      expect(session?.sessionId).toBe(mockArtwork.sessionId)
    })
  })

  describe('updateUserPreferences', () => {
    it('should update tone preference', () => {
      sessionManager.createSession(mockArtwork)
      const updated = sessionManager.updateUserPreferences(mockArtwork.sessionId, 'storyteller')

      expect(updated.userPreferences.preferredTone).toBe('storyteller')
    })

    it('should throw error for non-existent session', () => {
      expect(() => {
        sessionManager.updateUserPreferences('non-existent-id', 'curator')
      }).toThrow('Session not found')
    })
  })

  describe('completeSession', () => {
    it('should mark session as completed', () => {
      sessionManager.createSession(mockArtwork)
      const completed = sessionManager.completeSession(mockArtwork.sessionId)

      expect(completed.completedAt).toBeDefined()
    })

    it('should throw error for non-existent session', () => {
      expect(() => {
        sessionManager.completeSession('non-existent-id')
      }).toThrow('Session not found')
    })
  })

  describe('deleteSession', () => {
    it('should delete session', () => {
      sessionManager.createSession(mockArtwork)
      const deleted = sessionManager.deleteSession(mockArtwork.sessionId)

      expect(deleted).toBe(true)
      expect(sessionManager.getSession(mockArtwork.sessionId)).toBeNull()
    })

    it('should return false for non-existent session', () => {
      const deleted = sessionManager.deleteSession('non-existent-id')
      expect(deleted).toBe(false)
    })
  })

  describe('getSessionCount', () => {
    it('should return correct session count', () => {
      expect(sessionManager.getSessionCount()).toBe(0)

      sessionManager.createSession(mockArtwork)
      expect(sessionManager.getSessionCount()).toBe(1)

      const artwork2 = { ...mockArtwork, sessionId: '550e8400-e29b-41d4-a716-446655440001' }
      sessionManager.createSession(artwork2)
      expect(sessionManager.getSessionCount()).toBe(2)
    })
  })
})
