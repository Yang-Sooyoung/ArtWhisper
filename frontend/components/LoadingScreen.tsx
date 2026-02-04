'use client'

import { useAppStore } from '@/lib/store'

type LoadingStage = 'analyzing' | 'extracting' | 'generating' | 'finalizing'

interface LoadingScreenProps {
  stage: LoadingStage
  progress: number
  estimatedTime?: number
}

const stageMessages: Record<LoadingStage, Record<'en' | 'ko', string>> = {
  analyzing: {
    en: 'Analyzing artwork...',
    ko: '미술 작품 분석 중...',
  },
  extracting: {
    en: 'Finding artist information...',
    ko: '작가 정보 추출 중...',
  },
  generating: {
    en: 'Generating audio guide...',
    ko: '오디오 가이드 생성 중...',
  },
  finalizing: {
    en: 'Finalizing your experience...',
    ko: '마무리 중...',
  },
}

const stageDescriptions: Record<LoadingStage, Record<'en' | 'ko', string>> = {
  analyzing: {
    en: 'Using computer vision to identify the artwork',
    ko: '컴퓨터 비전을 사용하여 미술 작품을 식별하는 중',
  },
  extracting: {
    en: 'Extracting title, artist, and date information',
    ko: '제목, 작가, 연도 정보 추출 중',
  },
  generating: {
    en: 'Creating personalized audio narration',
    ko: '개인화된 오디오 내레이션 생성 중',
  },
  finalizing: {
    en: 'Preparing your audio guide',
    ko: '오디오 가이드 준비 중',
  },
}

export function LoadingScreen({ stage, progress, estimatedTime = 8 }: LoadingScreenProps) {
  const { language } = useAppStore()
  const remainingTime = Math.max(1, Math.ceil((estimatedTime * (100 - progress)) / 100))

  return (
    <main 
      className="min-h-screen flex flex-col items-center justify-center bg-dark-bg px-md sm:px-lg"
      role="main"
      aria-label={language === 'ko' ? '로딩 화면' : 'Loading screen'}
      aria-busy="true"
    >
      <div className="text-center max-w-md w-full">
        {/* Animated Loading Indicator */}
        <div className="mb-xl sm:mb-xxl flex justify-center">
          <div 
            className="relative w-20 h-20 sm:w-24 sm:h-24"
            aria-hidden="true"
          >
            <div className="absolute inset-0 rounded-full border-4 border-dark-secondary" />
            <div
              className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent-gold border-r-accent-gold animate-spin"
              style={{ animationDuration: '1.5s' }}
            />
          </div>
        </div>

        {/* Status Message */}
        <p 
          className="text-heading-3 sm:text-heading-2 text-text-light mb-md sm:mb-lg font-semibold"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {stageMessages[stage][language]}
        </p>

        {/* Stage Description */}
        <p className="text-body-sm text-text-medium mb-lg sm:mb-xl">
          {stageDescriptions[stage][language]}
        </p>

        {/* Progress Bar */}
        <div 
          className="w-full bg-dark-secondary rounded-full h-1 sm:h-2 mb-md sm:mb-lg overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={language === 'ko' ? '처리 진행률' : 'Processing progress'}
        >
          <div
            className="bg-accent-gold h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Progress Percentage */}
        <p className="text-body-sm text-text-medium mb-lg sm:mb-xl">{Math.round(progress)}%</p>

        {/* Estimated Time */}
        <p className="text-caption text-text-medium">
          {language === 'ko'
            ? remainingTime > 1
              ? `약 ${remainingTime}초 남음`
              : '거의 다 됐습니다...'
            : remainingTime > 1
            ? `About ${remainingTime} seconds remaining`
            : 'Almost done...'}
        </p>
      </div>
    </main>
  )
}
