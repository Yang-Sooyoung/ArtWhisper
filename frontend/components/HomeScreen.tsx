'use client'

import { memo, useCallback } from 'react'
import { useAppStore } from '@/lib/store'

interface HomeScreenProps {
  onStartCapture: () => void
}

export const HomeScreen = memo(function HomeScreen({ onStartCapture }: HomeScreenProps) {
  const { language, setLanguage } = useAppStore()

  const handleLanguageChange = useCallback((lang: 'en' | 'ko') => {
    setLanguage(lang)
  }, [setLanguage])

  return (
    <main 
      className="min-h-screen flex flex-col items-center justify-center bg-dark-bg px-md sm:px-lg md:px-xl relative"
      role="main"
      aria-label="ArtWhisper home screen"
    >
      {/* Language Selector - Top Right */}
      <div className="absolute top-lg right-lg sm:top-xl sm:right-xl flex gap-sm">
        <button
          onClick={() => handleLanguageChange('en')}
          className={`px-md py-sm rounded text-caption sm:text-body transition-all ${
            language === 'en'
              ? 'bg-accent-gold text-dark-bg font-semibold'
              : 'bg-dark-secondary text-text-light hover:bg-dark-secondary/80'
          }`}
          type="button"
          aria-label="Switch to English"
        >
          EN
        </button>
        <button
          onClick={() => handleLanguageChange('ko')}
          className={`px-md py-sm rounded text-caption sm:text-body transition-all ${
            language === 'ko'
              ? 'bg-accent-gold text-dark-bg font-semibold'
              : 'bg-dark-secondary text-text-light hover:bg-dark-secondary/80'
          }`}
          type="button"
          aria-label="Switch to Korean"
        >
          KO
        </button>
      </div>

      <div className="text-center max-w-md w-full">
        {/* Logo/Title */}
        <h1 className="text-heading-1 text-accent-gold mb-lg sm:mb-xl">
          ArtWhisper
        </h1>

        {/* Tagline */}
        <p className="text-heading-3 text-text-light mb-lg sm:mb-xl leading-tight">
          {language === 'en'
            ? 'Transform artwork into immersive audio experiences'
            : '미술 작품을 몰입형 오디오 경험으로 변환'}
        </p>

        {/* Description */}
        <p className="text-body text-text-medium mb-xl sm:mb-xxl leading-relaxed">
          {language === 'en'
            ? 'Photograph any artwork in a gallery or museum. Our AI will identify it, extract key information, and generate a personalized audio guide in your preferred tone.'
            : '갤러리나 박물관의 모든 미술 작품을 촬영하세요. 우리의 AI가 작품을 식별하고 주요 정보를 추출한 후 선호하는 톤으로 개인화된 오디오 가이드를 생성합니다.'}
        </p>

        {/* Primary CTA Button */}
        <button
          onClick={onStartCapture}
          className="w-full btn-primary mb-lg sm:mb-xl text-body sm:text-heading-3"
          aria-label={language === 'en' ? 'Start photographing artwork' : '미술 작품 촬영 시작'}
          type="button"
        >
          {language === 'en' ? 'Photograph Artwork' : '미술 작품 촬영'}
        </button>

        {/* Supplementary Text */}
        <p className="text-caption text-text-medium">
          {language === 'en'
            ? 'No audio guide rental needed. Just point and listen.'
            : '오디오 가이드 대여가 필요 없습니다. 그냥 가리키고 들으세요.'}
        </p>
      </div>
    </main>
  )
})
