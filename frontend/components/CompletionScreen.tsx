'use client'

import { useAppStore } from '@/lib/store'

interface CompletionScreenProps {
  onNextArtwork: () => void
  onHome: () => void
}

export function CompletionScreen({
  onNextArtwork,
  onHome,
}: CompletionScreenProps) {
  const { language } = useAppStore()

  return (
    <main 
      className="min-h-screen flex flex-col items-center justify-center bg-dark-bg px-md sm:px-lg"
      role="main"
      aria-label={language === 'ko' ? '완료 화면' : 'Completion screen'}
    >
      <div className="text-center max-w-md w-full">
        {/* Success Icon */}
        <div 
          className="mb-lg sm:mb-xl flex justify-center"
          aria-hidden="true"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-accent-gold rounded-full flex items-center justify-center">
            <span className="text-3xl sm:text-4xl">✓</span>
          </div>
        </div>

        {/* Completion Message */}
        <h1 className="text-heading-2 sm:text-heading-1 text-text-light mb-lg sm:mb-xl">
          {language === 'ko' ? '감상 완료' : 'Experience Complete'}
        </h1>

        <p className="text-body text-text-medium mb-xl sm:mb-xxl leading-relaxed">
          {language === 'ko'
            ? 'ArtWhisper와 함께 이 미술 작품을 감상해주셔서 감사합니다. 이 작품에 대한 새로운 통찰력과 감상을 얻으셨기를 바랍니다.'
            : 'Thank you for exploring this artwork with ArtWhisper. We hope you gained new insights and appreciation for this piece.'}
        </p>

        {/* Action Buttons */}
        <div className="space-y-md sm:space-y-lg">
          <button
            onClick={onNextArtwork}
            className="w-full btn-primary text-body sm:text-heading-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
            type="button"
            aria-label={language === 'ko' ? '다른 미술 작품 촬영' : 'Photograph another artwork'}
          >
            {language === 'ko' ? '다른 작품 촬영' : 'Photograph Another Artwork'}
          </button>
          <button
            onClick={onHome}
            className="w-full btn-secondary text-body sm:text-heading-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            type="button"
            aria-label={language === 'ko' ? '홈 화면으로 돌아가기' : 'Return to home screen'}
          >
            {language === 'ko' ? '홈으로 돌아가기' : 'Return to Home'}
          </button>
        </div>

        {/* Supplementary Text */}
        <p className="text-caption sm:text-body-sm text-text-medium mt-lg sm:mt-xl">
          {language === 'ko'
            ? '더 많은 미술 작품을 발견하고 예술에 대한 감상을 깊게 해보세요.'
            : 'Discover more artworks and deepen your appreciation for art.'}
        </p>
      </div>
    </main>
  )
}
