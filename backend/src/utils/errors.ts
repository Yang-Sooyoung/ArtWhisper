import { Response } from 'express'

export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const ErrorCodes = {
  // Image validation errors
  INVALID_IMAGE: 'INVALID_IMAGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  
  // Recognition errors
  LOW_CONFIDENCE: 'LOW_CONFIDENCE',
  VISION_API_ERROR: 'VISION_API_ERROR',
  COMPRESSION_ERROR: 'COMPRESSION_ERROR',
  
  // Audio generation errors
  AUDIO_GENERATION_FAILED: 'AUDIO_GENERATION_FAILED',
  TTS_API_ERROR: 'TTS_API_ERROR',
  
  // Narrative generation errors
  NARRATIVE_GENERATION_FAILED: 'NARRATIVE_GENERATION_FAILED',
  LLM_API_ERROR: 'LLM_API_ERROR',
  
  // General errors
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  INVALID_REQUEST: 'INVALID_REQUEST',
}

export function handleError(error: unknown, res: Response): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: error.code,
      message: error.message,
    })
    return
  }

  if (error instanceof Error) {
    const message = error.message

    // Image validation errors
    if (message.includes('INVALID_FILE_TYPE')) {
      res.status(400).json({
        error: ErrorCodes.INVALID_FILE_TYPE,
        message: 'Only JPEG, PNG, GIF, and WebP images are allowed',
      })
      return
    }

    if (message.includes('FILE_TOO_LARGE')) {
      res.status(413).json({
        error: ErrorCodes.FILE_TOO_LARGE,
        message: 'Image file is too large. Maximum size is 10MB.',
      })
      return
    }

    if (message.includes('INVALID_IMAGE')) {
      res.status(400).json({
        error: ErrorCodes.INVALID_IMAGE,
        message: 'Invalid image format or corrupted file',
      })
      return
    }

    // Recognition errors
    if (message.includes('LOW_CONFIDENCE')) {
      res.status(400).json({
        error: ErrorCodes.LOW_CONFIDENCE,
        message: 'Could not confidently identify the artwork. Please ensure the entire artwork is visible and well-lit.',
      })
      return
    }

    if (message.includes('Vision API error') || message.includes('VISION_API_ERROR')) {
      res.status(503).json({
        error: ErrorCodes.VISION_API_ERROR,
        message: 'The artwork recognition service is temporarily unavailable. Please try again.',
      })
      return
    }

    // Audio generation errors
    if (message.includes('TTS API error') || message.includes('TTS_API_ERROR')) {
      res.status(503).json({
        error: ErrorCodes.TTS_API_ERROR,
        message: 'The audio generation service is temporarily unavailable. Please try again.',
      })
      return
    }

    if (message.includes('Audio generation failed') || message.includes('AUDIO_GENERATION_FAILED')) {
      res.status(500).json({
        error: ErrorCodes.AUDIO_GENERATION_FAILED,
        message: 'Failed to generate audio guide. Please try again.',
      })
      return
    }

    // Narrative generation errors
    if (message.includes('LLM API error') || message.includes('LLM_API_ERROR')) {
      res.status(503).json({
        error: ErrorCodes.LLM_API_ERROR,
        message: 'The narrative generation service is temporarily unavailable. Please try again.',
      })
      return
    }

    if (message.includes('Failed to parse narrative') || message.includes('NARRATIVE_GENERATION_FAILED')) {
      res.status(500).json({
        error: ErrorCodes.NARRATIVE_GENERATION_FAILED,
        message: 'Failed to generate narrative. Please try again.',
      })
      return
    }

    // Default error
    res.status(500).json({
      error: ErrorCodes.INTERNAL_ERROR,
      message: 'An unexpected error occurred',
    })
  } else {
    res.status(500).json({
      error: ErrorCodes.INTERNAL_ERROR,
      message: 'An unexpected error occurred',
    })
  }
}
