import {
  validateSessionId,
  validateTone,
  validateAudioGenerationRequest,
  sanitizeErrorMessage,
  formatErrorResponse,
} from '../validation'

describe('Validation Utilities', () => {
  describe('validateSessionId', () => {
    it('should accept valid UUID v4', () => {
      const validUUID = '550e8400-e29b-41d4-a716-446655440000'
      expect(validateSessionId(validUUID)).toBe(true)
    })

    it('should reject invalid UUID format', () => {
      expect(validateSessionId('not-a-uuid')).toBe(false)
      expect(validateSessionId('550e8400-e29b-41d4-a716')).toBe(false)
      expect(validateSessionId('')).toBe(false)
    })

    it('should reject UUID v3 format', () => {
      const uuidV3 = '550e8400-e29b-31d4-a716-446655440000'
      expect(validateSessionId(uuidV3)).toBe(false)
    })
  })

  describe('validateTone', () => {
    it('should accept valid tones', () => {
      expect(validateTone('curator')).toBe(true)
      expect(validateTone('storyteller')).toBe(true)
    })

    it('should reject invalid tones', () => {
      expect(validateTone('invalid')).toBe(false)
      expect(validateTone('CURATOR')).toBe(false)
      expect(validateTone('')).toBe(false)
      expect(validateTone(null)).toBe(false)
      expect(validateTone(undefined)).toBe(false)
    })
  })

  describe('validateAudioGenerationRequest', () => {
    const validRequest = {
      sessionId: '550e8400-e29b-41d4-a716-446655440000',
      tone: 'curator',
      artwork: {
        title: 'Test Artwork',
        artist: 'Test Artist',
        year: '2024',
        type: 'painting',
        description: 'A test artwork',
      },
    }

    it('should accept valid request', () => {
      const result = validateAudioGenerationRequest(validRequest)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject request without sessionId', () => {
      const invalid = { ...validRequest, sessionId: undefined }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('sessionId'))).toBe(true)
    })

    it('should reject request with invalid sessionId', () => {
      const invalid = { ...validRequest, sessionId: 'invalid-uuid' }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('valid UUID'))).toBe(true)
    })

    it('should reject request without tone', () => {
      const invalid = { ...validRequest, tone: undefined }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('tone'))).toBe(true)
    })

    it('should reject request with invalid tone', () => {
      const invalid = { ...validRequest, tone: 'invalid' }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('curator'))).toBe(true)
    })

    it('should reject request without artwork', () => {
      const invalid = { ...validRequest, artwork: undefined }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('artwork'))).toBe(true)
    })

    it('should reject request with incomplete artwork', () => {
      const invalid = {
        ...validRequest,
        artwork: {
          title: 'Test Artwork',
          // missing other fields
        },
      }
      const result = validateAudioGenerationRequest(invalid)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should reject non-object request body', () => {
      const result = validateAudioGenerationRequest('not an object')
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('JSON object'))).toBe(true)
    })
  })

  describe('sanitizeErrorMessage', () => {
    it('should remove API key references', () => {
      const message = 'Error: Invalid API key provided'
      const sanitized = sanitizeErrorMessage(message)
      expect(sanitized).toBe('Authentication error occurred')
    })

    it('should remove credentials references', () => {
      const message = 'Error: Invalid credentials'
      const sanitized = sanitizeErrorMessage(message)
      expect(sanitized).toBe('Authentication error occurred')
    })

    it('should handle connection errors', () => {
      const message = 'Error: ECONNREFUSED'
      const sanitized = sanitizeErrorMessage(message)
      expect(sanitized).toBe('Service temporarily unavailable')
    })

    it('should handle DNS errors', () => {
      const message = 'Error: ENOTFOUND'
      const sanitized = sanitizeErrorMessage(message)
      expect(sanitized).toBe('Service temporarily unavailable')
    })

    it('should return original message for safe errors', () => {
      const message = 'Artwork not found'
      const sanitized = sanitizeErrorMessage(message)
      expect(sanitized).toBe('Artwork not found')
    })

    it('should handle Error objects', () => {
      const error = new Error('Test error message')
      const sanitized = sanitizeErrorMessage(error)
      expect(sanitized).toBe('Test error message')
    })
  })

  describe('formatErrorResponse', () => {
    it('should format error response with default status code', () => {
      const response = formatErrorResponse('TEST_ERROR', 'Test message')
      expect(response.error).toBe('TEST_ERROR')
      expect(response.message).toBe('Test message')
      expect(response.statusCode).toBe(400)
    })

    it('should format error response with custom status code', () => {
      const response = formatErrorResponse('NOT_FOUND', 'Resource not found', 404)
      expect(response.error).toBe('NOT_FOUND')
      expect(response.message).toBe('Resource not found')
      expect(response.statusCode).toBe(404)
    })

    it('should sanitize error message in response', () => {
      const response = formatErrorResponse('AUTH_ERROR', 'Invalid API key', 401)
      expect(response.message).toBe('Authentication error occurred')
    })
  })
})
