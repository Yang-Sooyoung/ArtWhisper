import { useEffect, useRef, useState } from 'react'

interface UseAudioPlaybackOptions {
  onEnded?: () => void
  onError?: (error: Error) => void
}

export const useAudioPlayback = (audioUrl: string | null, options?: UseAudioPlaybackOptions) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<Error | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Initialize audio element
  useEffect(() => {
    if (!audioUrl) return

    const audio = new Audio()
    audio.src = audioUrl

    // Handle metadata loaded
    const handleLoadedMetadata = () => {
      setDuration(audio.duration)
      setIsLoading(false)
    }

    // Handle time update
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
    }

    // Handle ended
    const handleEnded = () => {
      setIsPlaying(false)
      options?.onEnded?.()
    }

    // Handle error
    const handleError = () => {
      const error = new Error('Failed to load audio')
      setError(error)
      setIsLoading(false)
      options?.onError?.(error)
    }

    // Handle play
    const handlePlay = () => {
      setIsPlaying(true)
    }

    // Handle pause
    const handlePause = () => {
      setIsPlaying(false)
    }

    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)

    audioRef.current = audio
    setIsLoading(true)

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.pause()
      audio.src = ''
    }
  }, [audioUrl, options])

  // Play audio
  const play = async () => {
    if (!audioRef.current) return
    try {
      setError(null)
      await audioRef.current.play()
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to play audio')
      setError(error)
      options?.onError?.(error)
    }
  }

  // Pause audio
  const pause = () => {
    if (!audioRef.current) return
    audioRef.current.pause()
  }

  // Seek to specific time
  const seek = (time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = Math.max(0, Math.min(time, duration))
  }

  // Play specific section
  const playSection = async (startTime: number, endTime: number) => {
    if (!audioRef.current) return
    try {
      setError(null)
      audioRef.current.currentTime = startTime

      const handleTimeUpdate = () => {
        if (audioRef.current && audioRef.current.currentTime >= endTime) {
          audioRef.current.pause()
          audioRef.current.removeEventListener('timeupdate', handleTimeUpdate)
        }
      }

      audioRef.current.addEventListener('timeupdate', handleTimeUpdate)
      await audioRef.current.play()
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to play section')
      setError(error)
      options?.onError?.(error)
    }
  }

  // Stop audio
  const stop = () => {
    if (!audioRef.current) return
    audioRef.current.pause()
    audioRef.current.currentTime = 0
    setCurrentTime(0)
  }

  return {
    isPlaying,
    currentTime,
    duration,
    error,
    isLoading,
    play,
    pause,
    seek,
    playSection,
    stop,
  }
}
