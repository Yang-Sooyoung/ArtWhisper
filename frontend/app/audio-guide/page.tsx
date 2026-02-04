'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AudioGuideScreen } from '@/components/AudioGuideScreen'
import { LoadingScreen } from '@/components/LoadingScreen'
import { ErrorDisplay } from '@/components/ErrorDisplay'
import { RouteGuard } from '@/components/RouteGuard'
import { useAppStore } from '@/lib/store'
import { useApi } from '@/hooks/useApi'
import { ToneType } from '@/lib/types'

export default function AudioGuidePage() {
  const router = useRouter()
  const { artwork, audioGuide, language, setAudioGuide, setPreferredTone, error, setError } = useAppStore()
  const { generateAudio } = useApi()
  const [isRegenerating, setIsRegenerating] = useState(false)

  const handleToneChange = async (tone: ToneType) => {
    if (!artwork) return

    setIsRegenerating(true)
    setError(null)
    setPreferredTone(tone)

    try {
      const audioData = await generateAudio(artwork, tone, language)
      if (!audioData) {
        throw new Error('Failed to regenerate audio')
      }
      setAudioGuide(audioData)
      setIsRegenerating(false)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to regenerate audio'
      setError(errorMessage)
      setIsRegenerating(false)
    }
  }

  const handleNext = () => {
    router.push('/completion')
  }

  const handleHome = () => {
    router.push('/')
  }

  const handleErrorRetry = () => {
    setError(null)
  }

  const handleErrorDismiss = () => {
    setError(null)
  }

  if (isRegenerating) {
    return (
      <div id="main-content">
        <LoadingScreen stage="generating" progress={50} />
      </div>
    )
  }

  return (
    <div id="main-content">
      <RouteGuard requiredState="audioGuide" fallbackPath="/">
        {artwork && audioGuide && (
          <>
            <AudioGuideScreen
              artwork={artwork}
              audioGuide={audioGuide}
              onToneChange={handleToneChange}
              onNext={handleNext}
              onHome={handleHome}
            />
            {error && (
              <ErrorDisplay
                error={error}
                onRetry={handleErrorRetry}
                onDismiss={handleErrorDismiss}
              />
            )}
          </>
        )}
      </RouteGuard>
    </div>
  )
}
