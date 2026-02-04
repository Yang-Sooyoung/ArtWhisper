import { ToneType } from '../types/index'

/**
 * Validate session ID format
 */
export function validateSessionId(sessionId: string): boolean {
  // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(sessionId)
}

/**
 * Validate tone type
 */
export function validateTone(tone: unknown): tone is ToneType {
  return tone === 'curator' || tone === 'storyteller'
}

/**
 * Validate string length
 */
export function validateStringLength(value: string, minLength: number = 1, maxLength: number = 1000): boolean {
  if (typeof value !== 'string') {
    return false
  }
  return value.length >= minLength && value.length <= maxLength
}

/**
 * Validate artwork type
 */
export function validateArtworkType(type: unknown): boolean {
  const validTypes = ['painting', 'sculpture', 'installation', 'photograph', 'other']
  return typeof type === 'string' && validTypes.includes(type)
}

/**
 * Validate confidence score
 */
export function validateConfidenceScore(confidence: unknown): boolean {
  return typeof confidence === 'number' && confidence >= 0 && confidence <= 1
}

/**
 * Validate request body for audio generation
 */
export function validateAudioGenerationRequest(body: unknown): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!body || typeof body !== 'object') {
    errors.push('Request body must be a JSON object')
    return { valid: false, errors }
  }

  const req = body as Record<string, unknown>

  // Validate sessionId
  if (!req.sessionId || typeof req.sessionId !== 'string') {
    errors.push('sessionId is required and must be a string')
  } else if (!validateSessionId(req.sessionId)) {
    errors.push('sessionId must be a valid UUID')
  }

  // Validate tone
  if (!req.tone || typeof req.tone !== 'string') {
    errors.push('tone is required and must be a string')
  } else if (!validateTone(req.tone)) {
    errors.push('tone must be either "curator" or "storyteller"')
  }

  // Validate artwork object
  if (!req.artwork || typeof req.artwork !== 'object') {
    errors.push('artwork is required and must be an object')
  } else {
    const artwork = req.artwork as Record<string, unknown>

    if (!artwork.title || typeof artwork.title !== 'string') {
      errors.push('artwork.title is required and must be a string')
    } else if (!validateStringLength(artwork.title, 1, 500)) {
      errors.push('artwork.title must be between 1 and 500 characters')
    }

    if (!artwork.artist || typeof artwork.artist !== 'string') {
      errors.push('artwork.artist is required and must be a string')
    } else if (!validateStringLength(artwork.artist, 1, 500)) {
      errors.push('artwork.artist must be between 1 and 500 characters')
    }

    if (!artwork.year || typeof artwork.year !== 'string') {
      errors.push('artwork.year is required and must be a string')
    } else if (!validateStringLength(artwork.year, 1, 50)) {
      errors.push('artwork.year must be between 1 and 50 characters')
    }

    if (!artwork.type || typeof artwork.type !== 'string') {
      errors.push('artwork.type is required and must be a string')
    } else if (!validateArtworkType(artwork.type)) {
      errors.push('artwork.type must be one of: painting, sculpture, installation, photograph, other')
    }

    if (!artwork.description || typeof artwork.description !== 'string') {
      errors.push('artwork.description is required and must be a string')
    } else if (!validateStringLength(artwork.description, 1, 5000)) {
      errors.push('artwork.description must be between 1 and 5000 characters')
    }

    if (artwork.confidence !== undefined) {
      if (!validateConfidenceScore(artwork.confidence)) {
        errors.push('artwork.confidence must be a number between 0 and 1')
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Sanitize error message for client response
 */
export function sanitizeErrorMessage(error: Error | string): string {
  const message = typeof error === 'string' ? error : error.message

  // Remove sensitive information
  if (message.includes('API key') || message.includes('credentials')) {
    return 'Authentication error occurred'
  }

  if (message.includes('ECONNREFUSED') || message.includes('ENOTFOUND')) {
    return 'Service temporarily unavailable'
  }

  // Return original message if it's safe
  return message
}

/**
 * Format API error response
 */
export function formatErrorResponse(
  code: string,
  message: string,
  statusCode: number = 400
): {
  error: string
  message: string
  statusCode: number
} {
  return {
    error: code,
    message: sanitizeErrorMessage(message),
    statusCode,
  }
}
