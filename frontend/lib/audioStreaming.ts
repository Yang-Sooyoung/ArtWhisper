/**
 * Audio streaming utilities for progressive audio loading
 */

interface AudioStreamOptions {
  onProgress?: (loaded: number, total: number) => void
  onError?: (error: Error) => void
}

/**
 * Stream audio file with progress tracking
 */
export async function streamAudio(
  url: string,
  options: AudioStreamOptions = {}
): Promise<ArrayBuffer> {
  const { onProgress, onError } = options

  try {
    const response = await fetch(url, {
      headers: {
        Range: 'bytes=0-',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch audio: ${response.statusText}`)
    }

    const contentLength = response.headers.get('content-length')
    const total = parseInt(contentLength || '0', 10)

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('Failed to get response reader')
    }

    const chunks: Uint8Array[] = []
    let loaded = 0

    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      chunks.push(value)
      loaded += value.length

      if (onProgress) {
        onProgress(loaded, total)
      }
    }

    // Combine chunks into single ArrayBuffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0)
    const buffer = new Uint8Array(totalLength)
    let offset = 0

    for (const chunk of chunks) {
      buffer.set(chunk, offset)
      offset += chunk.length
    }

    return buffer.buffer
  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error')
    if (onError) {
      onError(err)
    }
    throw err
  }
}

/**
 * Create audio element with streaming support
 */
export function createAudioElement(url: string): HTMLAudioElement {
  const audio = new Audio()
  audio.src = url
  audio.crossOrigin = 'anonymous'
  return audio
}

/**
 * Get audio duration without loading entire file
 */
export async function getAudioDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio()
    audio.src = url
    audio.crossOrigin = 'anonymous'

    audio.addEventListener('loadedmetadata', () => {
      resolve(audio.duration)
    })

    audio.addEventListener('error', () => {
      reject(new Error('Failed to load audio metadata'))
    })

    // Start loading
    audio.load()
  })
}

/**
 * Preload audio for faster playback
 */
export async function preloadAudio(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio()
    audio.src = url
    audio.crossOrigin = 'anonymous'

    audio.addEventListener('canplay', () => {
      resolve()
    })

    audio.addEventListener('error', () => {
      reject(new Error('Failed to preload audio'))
    })

    audio.load()
  })
}
