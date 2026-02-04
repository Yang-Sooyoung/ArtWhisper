'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CameraView } from '@/components/CameraView'
import { LoadingScreen } from '@/components/LoadingScreen'
import { ErrorDisplay } from '@/components/ErrorDisplay'
import { useAppStore } from '@/lib/store'
import { useApi } from '@/hooks/useApi'

type ProcessingStage = 'analyzing' | 'extracting' | 'generating' | 'finalizing'

export default function CameraPage() {
  const router = useRouter()
  const { setArtwork, setAudioGuide, preferredTone, language, setIsLoading, setError, error } = useAppStore()
  const { recognizeArtwork, generateAudio } = useApi()
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('analyzing')
  const [processingProgress, setProcessingProgress] = useState(0)

  const handleCameraCapture = async (image: Blob) => {
    setIsProcessing(true)
    setProcessingProgress(0)
    setError(null)

    try {
      // Stage 1: Analyze artwork
      setProcessingStage('analyzing')
      setProcessingProgress(20)

      const artworkData = await recognizeArtwork(image, language)
      if (!artworkData) {
        throw new Error('Failed to recognize artwork')
      }
      setArtwork(artworkData)

      // Stage 2: Extract information
      setProcessingStage('extracting')
      setProcessingProgress(40)

      // Stage 3: Generate audio
      setProcessingStage('generating')
      setProcessingProgress(60)

      const audioData = await generateAudio(artworkData, preferredTone, language)
      if (!audioData) {
        throw new Error('Failed to generate audio')
      }
      setAudioGuide(audioData)

      // Stage 4: Finalize
      setProcessingStage('finalizing')
      setProcessingProgress(100)

      // Brief delay to show completion
      await new Promise((resolve) => setTimeout(resolve, 500))

      setIsProcessing(false)

      // Navigate to audio guide screen
      router.push('/audio-guide')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process artwork'
      setError(errorMessage)
      setIsProcessing(false)
    }
  }

  const handleCameraCancel = () => {
    setError(null)
    router.back()
  }

  const handleErrorRetry = () => {
    setError(null)
    setIsProcessing(false)
  }

  const handleErrorDismiss = () => {
    setError(null)
    setIsProcessing(false)
    router.back()
  }

  if (isProcessing) {
    return (
      <div id="main-content">
        <LoadingScreen stage={processingStage} progress={processingProgress} />
      </div>
    )
  }

  return (
    <div id="main-content">
      <CameraView
        onCapture={handleCameraCapture}
        onCancel={handleCameraCancel}
      />
      {error && (
        <ErrorDisplay
          error={error}
          onRetry={handleErrorRetry}
          onDismiss={handleErrorDismiss}
        />
      )}
    </div>
  )
}
