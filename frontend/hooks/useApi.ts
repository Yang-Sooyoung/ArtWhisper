import { useState, useCallback } from 'react'
import axios, { AxiosError, AxiosProgressEvent } from 'axios'
import { ArtworkData, AudioGuideData, ToneType, RecognitionResponse, AudioGenerationResponse } from '@/lib/types'
import { compressImage } from '@/lib/imageCompression'

interface UseApiOptions {
  baseURL?: string
  maxRetries?: number
  retryDelay?: number
  onError?: (error: Error) => void
}

interface ApiError {
  message: string
  status?: number
  code?: string
}

const DEFAULT_MAX_RETRIES = 3
const DEFAULT_RETRY_DELAY = 1000

export const useApi = (options?: UseApiOptions) => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const baseURL = options?.baseURL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
  const maxRetries = options?.maxRetries ?? DEFAULT_MAX_RETRIES
  const retryDelay = options?.retryDelay ?? DEFAULT_RETRY_DELAY

  // Exponential backoff delay
  const getRetryDelay = (attempt: number): number => {
    return retryDelay * Math.pow(2, attempt - 1)
  }

  // Check if error is retryable
  const isRetryableError = (err: AxiosError): boolean => {
    if (!err.response) return true // Network error
    const status = err.response.status
    return status === 408 || status === 429 || status >= 500
  }

  // Format error message from response
  const formatErrorMessage = (err: AxiosError): string => {
    if (err.response?.data) {
      const data = err.response.data as any
      if (data.error && data.message) {
        return `${data.error}: ${data.message}`
      }
      if (data.message) {
        return data.message
      }
    }

    // Handle specific error codes
    if (err.code === 'ECONNABORTED') {
      return 'Request timeout: The server took too long to respond'
    }
    if (err.code === 'ECONNREFUSED') {
      return 'Network error: Could not connect to the server'
    }
    if (err.code === 'ERR_NETWORK') {
      return 'Network error: Please check your internet connection'
    }

    // Handle HTTP status codes
    if (err.response?.status === 400) {
      return 'Invalid request: Please check your input'
    }
    if (err.response?.status === 413) {
      return 'FILE_TOO_LARGE: Image file is too large'
    }
    if (err.response?.status === 408) {
      return 'Request timeout: Please try again'
    }
    if (err.response?.status === 429) {
      return 'Too many requests: Please wait a moment and try again'
    }
    if (err.response?.status === 503) {
      return 'SERVICE_UNAVAILABLE: Service is temporarily unavailable'
    }
    if (err.response?.status === 504) {
      return 'Gateway timeout: The server is not responding'
    }

    if (err.message) {
      return err.message
    }
    return 'An unexpected error occurred'
  }

  // Make API request with retry logic
  const request = useCallback(
    async <T,>(
      method: 'get' | 'post' | 'put' | 'delete' | 'patch',
      url: string,
      data?: unknown,
      customOptions?: UseApiOptions
    ): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      const finalMaxRetries = customOptions?.maxRetries ?? maxRetries
      let lastError: ApiError | null = null

      for (let attempt = 0; attempt <= finalMaxRetries; attempt++) {
        try {
          const response = await axios({
            method,
            url: `${baseURL}${url}`,
            data,
            timeout: 30000,
          })

          setIsLoading(false)
          return response.data as T
        } catch (err) {
          const axiosError = err as AxiosError

          lastError = {
            message: formatErrorMessage(axiosError),
            status: axiosError.response?.status,
            code: axiosError.code,
          }

          // If not retryable or last attempt, break
          if (!isRetryableError(axiosError) || attempt === finalMaxRetries) {
            break
          }

          // Wait before retrying
          const delay = getRetryDelay(attempt + 1)
          await new Promise((resolve) => setTimeout(resolve, delay))
        }
      }

      // All retries exhausted
      if (lastError) {
        setError(lastError)
        options?.onError?.(new Error(lastError.message))
      }

      setIsLoading(false)
      return null
    },
    [baseURL, maxRetries, retryDelay, options]
  )

  // Convenience methods
  const get = useCallback(
    async <T,>(url: string, customOptions?: UseApiOptions) =>
      request<T>('get', url, undefined, customOptions),
    [request]
  )

  const post = useCallback(
    async <T,>(url: string, data?: unknown, customOptions?: UseApiOptions) =>
      request<T>('post', url, data, customOptions),
    [request]
  )

  const put = useCallback(
    async <T,>(url: string, data?: unknown, customOptions?: UseApiOptions) =>
      request<T>('put', url, data, customOptions),
    [request]
  )

  const patch = useCallback(
    async <T,>(url: string, data?: unknown, customOptions?: UseApiOptions) =>
      request<T>('patch', url, data, customOptions),
    [request]
  )

  const del = useCallback(
    async <T,>(url: string, customOptions?: UseApiOptions) =>
      request<T>('delete', url, undefined, customOptions),
    [request]
  )

  // Upload file with progress tracking and compression
  const uploadFile = useCallback(
    async <T,>(
      url: string,
      file: Blob,
      onProgress?: (progress: number) => void,
      customOptions?: UseApiOptions
    ): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      const finalMaxRetries = customOptions?.maxRetries ?? maxRetries
      let lastError: ApiError | null = null

      for (let attempt = 0; attempt <= finalMaxRetries; attempt++) {
        try {
          // Compress image before upload
          let fileToUpload = file
          if (file.type.startsWith('image/')) {
            try {
              fileToUpload = await compressImage(file as any, {
                quality: 0.85,
                maxWidth: 2048,
                maxHeight: 2048,
              })
            } catch (compressionError) {
              console.warn('Image compression failed, using original:', compressionError)
              // Continue with original file if compression fails
            }
          }

          const formData = new FormData()
          formData.append('image', fileToUpload)

          const response = await axios({
            method: 'post',
            url: `${baseURL}${url}`,
            data: formData,
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            timeout: 60000,
            onUploadProgress: (progressEvent: AxiosProgressEvent) => {
              if (progressEvent.total) {
                const progress = (progressEvent.loaded / progressEvent.total) * 100
                onProgress?.(progress)
              }
            },
          })

          setIsLoading(false)
          return response.data as T
        } catch (err) {
          const axiosError = err as AxiosError

          lastError = {
            message: formatErrorMessage(axiosError),
            status: axiosError.response?.status,
            code: axiosError.code,
          }

          if (!isRetryableError(axiosError) || attempt === finalMaxRetries) {
            break
          }

          const delay = getRetryDelay(attempt + 1)
          await new Promise((resolve) => setTimeout(resolve, delay))
        }
      }

      if (lastError) {
        setError(lastError)
        options?.onError?.(new Error(lastError.message))
      }

      setIsLoading(false)
      return null
    },
    [baseURL, maxRetries, retryDelay, options]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Recognize artwork from image
  const recognizeArtwork = useCallback(
    async (image: Blob, language: 'en' | 'ko' = 'en'): Promise<ArtworkData> => {
      const response = await uploadFile<RecognitionResponse>(
        `/artwork/recognize?language=${language}`,
        image
      )

      if (!response) {
        throw new Error('Failed to recognize artwork')
      }

      return response.artwork
    },
    [uploadFile]
  )

  // Generate audio guide
  const generateAudio = useCallback(
    async (artwork: ArtworkData, tone: ToneType, language: 'en' | 'ko' = 'en'): Promise<AudioGuideData> => {
      const response = await post<AudioGenerationResponse>(
        '/audio/generate',
        {
          sessionId: artwork.sessionId,
          artwork,
          tone,
          language,
        }
      )

      if (!response) {
        throw new Error('Failed to generate audio')
      }

      return {
        sessionId: artwork.sessionId,
        audioUrl: response.audioUrl,
        duration: response.duration,
        tone,
        sections: response.sections,
        generatedAt: new Date().toISOString(),
      }
    },
    [post]
  )

  return {
    isLoading,
    error,
    request,
    get,
    post,
    put,
    patch,
    delete: del,
    uploadFile,
    clearError,
    recognizeArtwork,
    generateAudio,
  }
}
