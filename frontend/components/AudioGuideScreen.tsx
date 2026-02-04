'use client'

import { useState, useEffect, memo, useCallback, ReactNode, useRef } from 'react'
import { ArtworkData, AudioGuideData, ToneType } from '@/lib/types'
import { useAppStore } from '@/lib/store'
import { ToneSelectionModal } from './ToneSelectionModal'

interface AudioGuideScreenProps {
  artwork: ArtworkData
  audioGuide: AudioGuideData
  onToneChange: (tone: ToneType) => void
  onNext: () => void
  onHome: () => void
}

export const AudioGuideScreen = memo(function AudioGuideScreen({
  artwork,
  audioGuide,
  onToneChange,
  onNext,
  onHome,
}: AudioGuideScreenProps): ReactNode {
  const { language } = useAppStore()
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [showToneModal, setShowToneModal] = useState(false)
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null)
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Update audio element when audioGuide changes
  useEffect(() => {
    if (audioElement) {
      audioElement.src = `http://localhost:3001${audioGuide.audioUrl}`
      audioElement.pause()
      setIsPlaying(false)
      setCurrentTime(0)
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current)
        simulationIntervalRef.current = null
      }
    }
  }, [audioGuide.audioUrl, audioElement])

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current)
      }
    }
  }, [])

  const handlePlayPause = useCallback(() => {
    if (!audioElement) return

    if (isPlaying) {
      audioElement.pause()
      setIsPlaying(false)
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current)
        simulationIntervalRef.current = null
      }
    } else {
      // Play actual audio
      audioElement.play().catch((error) => {
        console.error('Error playing audio:', error)
      })
      setIsPlaying(true)
    }
  }, [audioElement, isPlaying])

  const handleSeek = useCallback((time: number) => {
    if (audioElement) {
      audioElement.currentTime = time
      setCurrentTime(time)
    }
  }, [audioElement])

  const handleTimeUpdate = useCallback((e: React.SyntheticEvent<HTMLAudioElement>) => {
    setCurrentTime((e.currentTarget as HTMLAudioElement).currentTime)
  }, [])

  const handleToneSelect = useCallback((tone: ToneType) => {
    setShowToneModal(false)
    setIsPlaying(false)
    setCurrentTime(0)
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current)
      simulationIntervalRef.current = null
    }
    if (audioElement) {
      audioElement.pause()
      audioElement.currentTime = 0
    }
    onToneChange(tone)
  }, [onToneChange, audioElement])

  const handleSupplementarySection = useCallback((section: 'appreciationPoints' | 'artistStory') => {
    if (!audioElement) return

    // Stop current playback
    audioElement.pause()
    setIsPlaying(false)
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current)
      simulationIntervalRef.current = null
    }

    const sectionData = audioGuide.sections[section]
    setCurrentTime(sectionData.start)
    audioElement.currentTime = sectionData.start

    // Start playback from section
    audioElement.play().catch((error) => {
      console.error('Error playing audio:', error)
    })
    setIsPlaying(true)

    // Stop playback at section end
    const checkInterval = setInterval(() => {
      if (audioElement.currentTime >= sectionData.end) {
        audioElement.pause()
        setIsPlaying(false)
        clearInterval(checkInterval)
      }
    }, 100)
    simulationIntervalRef.current = checkInterval
  }, [audioElement, audioGuide.sections])

  const handleAudioEnded = useCallback(() => {
    setIsPlaying(false)
    setCurrentTime(0)
  }, [])

  // Handle audio errors
  const handleAudioError = useCallback((e: React.SyntheticEvent<HTMLAudioElement>) => {
    const audio = e.currentTarget
    console.error('Audio error:', {
      error: audio.error,
      src: audio.src,
      networkState: audio.networkState,
      readyState: audio.readyState,
    })
  }, [])

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }, [])

  return (
    <main 
      className="min-h-screen flex flex-col bg-dark-bg pb-40 sm:pb-48"
      role="main"
      aria-label={language === 'ko' ? '오디오 가이드 화면' : 'Audio guide screen'}
    >
      {/* Artwork Image */}
      <div className="w-full h-80 sm:h-96 bg-dark-secondary overflow-hidden flex items-center justify-center">
        <img
          src={`http://localhost:3001${artwork.imageUrl}`}
          alt={artwork.title}
          crossOrigin="anonymous"
          className="w-full h-full object-contain"
        />
      </div>

      {/* Artwork Information */}
      <div className="px-md sm:px-lg py-lg sm:py-xl border-b border-dark-secondary">
        <h2 className="text-heading-2 sm:text-heading-1 text-text-light mb-md sm:mb-lg">{artwork.title}</h2>
        <p className="text-body text-text-medium mb-sm">{artwork.artist}</p>
        <p className="text-body-sm text-text-medium">{artwork.year}</p>
      </div>

      {/* Tone Selection */}
      <div className="px-md sm:px-lg py-md sm:py-lg border-b border-dark-secondary">
        <button
          onClick={() => setShowToneModal(true)}
          className="w-full text-left hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold rounded px-sm py-sm"
          type="button"
          aria-label={language === 'ko' 
            ? `내레이션 스타일 변경. 현재 설정: ${audioGuide.tone === 'curator' ? '큐레이터 톤' : '스토리텔러 톤'}`
            : `Change narration style. Currently set to ${audioGuide.tone === 'curator' ? 'Curator Tone' : 'Storyteller Tone'}`}
        >
          <p className="text-body-sm text-text-medium mb-sm">
            {language === 'ko' ? '내레이션 스타일' : 'Narration Style'}
          </p>
          <p className="text-body text-text-light font-semibold capitalize">
            {audioGuide.tone === 'curator' 
              ? (language === 'ko' ? '큐레이터 톤' : 'Curator Tone')
              : (language === 'ko' ? '스토리텔러 톤' : 'Storyteller Tone')}
          </p>
        </button>
      </div>

      {/* Supplementary Sections */}
      <div className="px-md sm:px-lg py-md sm:py-lg border-b border-dark-secondary flex gap-md sm:gap-lg flex-col sm:flex-row">
        <button
          onClick={() => handleSupplementarySection('appreciationPoints')}
          className="flex-1 bg-dark-secondary text-text-light font-semibold py-md sm:py-lg px-md sm:px-lg rounded-lg hover:bg-dark-secondary/80 transition-colors duration-200 text-body-sm sm:text-body min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
          type="button"
          aria-label={language === 'ko' ? '감상 포인트 섹션 재생' : 'Play appreciation points section'}
        >
          {language === 'ko' ? '감상 포인트' : 'Appreciation Points'}
        </button>
        <button
          onClick={() => handleSupplementarySection('artistStory')}
          className="flex-1 bg-dark-secondary text-text-light font-semibold py-md sm:py-lg px-md sm:px-lg rounded-lg hover:bg-dark-secondary/80 transition-colors duration-200 text-body-sm sm:text-body min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
          type="button"
          aria-label={language === 'ko' ? '작가의 이야기 섹션 재생' : "Play artist's story section"}
        >
          {language === 'ko' ? '작가의 이야기' : "Artist's Story"}
        </button>
      </div>

      {/* Audio Player Controls - Fixed at Bottom */}
      <div 
        className="fixed bottom-0 left-0 right-0 bg-dark-secondary border-t border-dark-secondary px-md sm:px-lg py-md sm:py-lg"
        role="region"
        aria-label={language === 'ko' ? '오디오 플레이어 컨트롤' : 'Audio player controls'}
      >
        {/* Play/Pause Button */}
        <div className="flex items-center gap-md sm:gap-lg mb-md sm:mb-lg">
          <button
            onClick={handlePlayPause}
            className="flex-shrink-0 w-touch h-touch bg-accent-gold text-dark-bg rounded-full flex items-center justify-center hover:bg-accent-ivory transition-colors duration-200 font-bold text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
            type="button"
            aria-label={isPlaying 
              ? (language === 'ko' ? '오디오 일시 정지' : 'Pause audio')
              : (language === 'ko' ? '오디오 재생' : 'Play audio')}
            aria-pressed={isPlaying}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          {/* Time Display */}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between text-text-medium text-caption sm:text-body-sm mb-sm">
              <span aria-label={language === 'ko' 
                ? `현재 시간: ${formatTime(currentTime)}`
                : `Current time: ${formatTime(currentTime)}`}>
                {formatTime(currentTime)}
              </span>
              <span aria-label={language === 'ko'
                ? `총 시간: ${formatTime(audioGuide.duration)}`
                : `Total duration: ${formatTime(audioGuide.duration)}`}>
                {formatTime(audioGuide.duration)}
              </span>
            </div>

            {/* Progress Bar */}
            <input
              type="range"
              min="0"
              max={audioGuide.duration}
              value={currentTime}
              onChange={(e) => handleSeek(parseFloat(e.target.value))}
              className="w-full h-1 bg-dark-bg rounded-full appearance-none cursor-pointer accent-accent-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
              aria-label={language === 'ko' ? '오디오 진행률 슬라이더' : 'Audio progress slider'}
              aria-valuemin={0}
              aria-valuemax={audioGuide.duration}
              aria-valuenow={Math.round(currentTime)}
              aria-valuetext={language === 'ko'
                ? `${formatTime(currentTime)} / ${formatTime(audioGuide.duration)}`
                : `${formatTime(currentTime)} of ${formatTime(audioGuide.duration)}`}
            />
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-md sm:gap-lg flex-col sm:flex-row">
          <button
            onClick={onHome}
            className="flex-1 btn-tertiary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            type="button"
            aria-label={language === 'ko' ? '홈 화면으로 돌아가기' : 'Return to home screen'}
          >
            {language === 'ko' ? '홈' : 'Home'}
          </button>
          <button
            onClick={onNext}
            className="flex-1 btn-primary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
            type="button"
            aria-label={language === 'ko' ? '감상 완료' : 'Complete experience'}
          >
            {language === 'ko' ? '감상 완료' : 'Complete'}
          </button>
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={setAudioElement}
        src={`http://localhost:3001${audioGuide.audioUrl}`}
        crossOrigin="anonymous"
        onTimeUpdate={handleTimeUpdate}
        onError={handleAudioError}
        onEnded={handleAudioEnded}
        aria-label={language === 'ko' ? '오디오 가이드 내레이션' : 'Audio guide narration'}
      />

      {/* Tone Selection Modal */}
      {showToneModal && (
        <ToneSelectionModal
          currentTone={audioGuide.tone}
          onSelect={handleToneSelect}
          onCancel={() => setShowToneModal(false)}
        />
      )}
    </main>
  )
})
