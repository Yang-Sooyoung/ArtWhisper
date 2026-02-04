'use client'

interface ErrorDisplayProps {
  error: string | null
  onRetry?: () => void
  onDismiss?: () => void
  showDetails?: boolean
}

export function ErrorDisplay({ error, onRetry, onDismiss, showDetails = false }: ErrorDisplayProps) {
  if (!error) return null

  // Map error codes to user-friendly messages
  const getErrorMessage = (errorText: string): { title: string; description: string; icon: string } => {
    // Image recognition errors
    if (errorText.includes('LOW_CONFIDENCE')) {
      return {
        title: 'Artwork Not Recognized',
        description: 'Please ensure the entire artwork is visible and well-lit. Try repositioning and retaking the photo.',
        icon: '📸',
      }
    }
    if (errorText.includes('INVALID_IMAGE') || errorText.includes('INVALID_FILE_TYPE')) {
      return {
        title: 'Invalid Image Format',
        description: 'The image format is not supported. Please use JPEG, PNG, GIF, or WebP.',
        icon: '🖼',
      }
    }
    if (errorText.includes('FILE_TOO_LARGE')) {
      return {
        title: 'Image Too Large',
        description: 'The image file is too large. Please use an image smaller than 10MB.',
        icon: '📦',
      }
    }
    if (errorText.includes('VISION_API_ERROR')) {
      return {
        title: 'Recognition Service Error',
        description: 'The artwork recognition service encountered an error. Please try again.',
        icon: '🔍',
      }
    }

    // Audio generation errors
    if (errorText.includes('AUDIO_GENERATION_FAILED') || errorText.includes('Failed to generate audio')) {
      return {
        title: 'Audio Generation Failed',
        description: 'The audio guide could not be generated. Please try again or select a different tone.',
        icon: '🎵',
      }
    }
    if (errorText.includes('TTS_API_ERROR')) {
      return {
        title: 'Audio Service Error',
        description: 'The text-to-speech service is temporarily unavailable. Please try again.',
        icon: '🔊',
      }
    }

    // Network errors
    if (errorText.includes('network') || errorText.includes('Network') || errorText.includes('ECONNREFUSED')) {
      return {
        title: 'Network Connection Error',
        description: 'Please check your internet connection and try again.',
        icon: '📡',
      }
    }
    if (errorText.includes('timeout') || errorText.includes('Timeout')) {
      return {
        title: 'Request Timeout',
        description: 'The request took too long. Please check your connection and try again.',
        icon: '⏱',
      }
    }
    if (errorText.includes('SERVICE_UNAVAILABLE') || errorText.includes('503')) {
      return {
        title: 'Service Temporarily Unavailable',
        description: 'Our services are temporarily unavailable. Please try again in a few moments.',
        icon: '🔧',
      }
    }

    // Default error
    return {
      title: 'Something Went Wrong',
      description: 'An unexpected error occurred. Please try again.',
      icon: '⚠',
    }
  }

  const { title, description, icon } = getErrorMessage(error)

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-md sm:px-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="error-title"
      aria-describedby="error-description"
    >
      <div className="bg-dark-secondary rounded-lg p-lg sm:p-xl max-w-md w-full">
        {/* Error Icon */}
        <div 
          className="mb-lg sm:mb-xl flex justify-center"
          aria-hidden="true"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-error-light rounded-full flex items-center justify-center">
            <span className="text-3xl sm:text-4xl">{icon}</span>
          </div>
        </div>

        {/* Error Title */}
        <h2 
          id="error-title"
          className="text-heading-3 sm:text-heading-2 text-text-light mb-md sm:mb-lg text-center"
          role="alert"
        >
          {title}
        </h2>

        {/* Error Description */}
        <p 
          id="error-description"
          className="text-body-sm sm:text-body text-text-medium text-center mb-lg sm:mb-xl"
        >
          {description}
        </p>

        {/* Error Details (Development Only) */}
        {showDetails && process.env.NODE_ENV === 'development' && (
          <div 
            className="mb-lg sm:mb-xl bg-dark-bg rounded p-md text-left"
            role="region"
            aria-label="Error details"
          >
            <p className="text-caption text-text-medium font-mono break-words">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-md sm:gap-lg flex-col sm:flex-row">
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="flex-1 btn-tertiary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
              type="button"
              aria-label="Dismiss error message"
            >
              Dismiss
            </button>
          )}
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex-1 btn-primary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
              type="button"
              aria-label="Retry the operation"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
