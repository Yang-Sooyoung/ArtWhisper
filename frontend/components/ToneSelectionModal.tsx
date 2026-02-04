'use client'

import { useState } from 'react'
import { ToneType } from '@/lib/types'
import { useAppStore } from '@/lib/store'

interface ToneSelectionModalProps {
  currentTone: ToneType
  onSelect: (tone: ToneType) => void
  onCancel: () => void
}

export function ToneSelectionModal({
  currentTone,
  onSelect,
  onCancel,
}: ToneSelectionModalProps) {
  const { language } = useAppStore()
  const [selectedTone, setSelectedTone] = useState<ToneType>(currentTone)

  const handleConfirm = () => {
    onSelect(selectedTone)
  }

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-end z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tone-modal-title"
    >
      <div className="w-full bg-dark-secondary rounded-t-2xl px-md sm:px-lg py-lg sm:py-xl animate-slide-in-from-bottom">
        {/* Header */}
        <h2 
          id="tone-modal-title"
          className="text-heading-2 sm:text-heading-1 text-text-light mb-lg sm:mb-xl"
        >
          {language === 'ko' ? '내레이션 스타일 선택' : 'Choose Narration Style'}
        </h2>

        {/* Tone Options */}
        <div className="space-y-md sm:space-y-lg mb-lg sm:mb-xl">
          {/* Curator Tone */}
          <button
            onClick={() => setSelectedTone('curator')}
            className={`w-full p-md sm:p-lg rounded-lg border-2 transition-all duration-200 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold ${
              selectedTone === 'curator'
                ? 'border-accent-gold bg-dark-bg'
                : 'border-dark-secondary bg-dark-bg/50 hover:border-text-medium'
            }`}
            type="button"
            aria-pressed={selectedTone === 'curator'}
            aria-label={language === 'ko'
              ? '큐레이터 톤: 형식적이고 존경스러운 남성 음성'
              : 'Curator Tone: Formal and respectful male voice'}
          >
            <div className="flex items-start gap-md">
              <div
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-sm ${
                  selectedTone === 'curator'
                    ? 'border-accent-gold bg-accent-gold'
                    : 'border-text-medium'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-text-light text-body">
                  {language === 'ko' ? '큐레이터 톤' : 'Curator Tone'}
                </p>
                <p className="text-text-medium text-body-sm">
                  {language === 'ko'
                    ? '미술 작품의 역사적 배경과 예술적 의의를 전문적이고 정중하게 설명합니다.'
                    : 'Explains the historical context and artistic significance with professionalism and respect.'}
                </p>
              </div>
            </div>
          </button>

          {/* Storyteller Tone */}
          <button
            onClick={() => setSelectedTone('storyteller')}
            className={`w-full p-md sm:p-lg rounded-lg border-2 transition-all duration-200 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold ${
              selectedTone === 'storyteller'
                ? 'border-accent-gold bg-dark-bg'
                : 'border-dark-secondary bg-dark-bg/50 hover:border-text-medium'
            }`}
            type="button"
            aria-pressed={selectedTone === 'storyteller'}
            aria-label={language === 'ko'
              ? '스토리텔러 톤: 감정적이고 매력적인 여성 음성'
              : 'Storyteller Tone: Emotional and engaging female voice'}
          >
            <div className="flex items-start gap-md">
              <div
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-sm ${
                  selectedTone === 'storyteller'
                    ? 'border-accent-gold bg-accent-gold'
                    : 'border-text-medium'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-text-light text-body">
                  {language === 'ko' ? '스토리텔러 톤' : 'Storyteller Tone'}
                </p>
                <p className="text-text-medium text-body-sm">
                  {language === 'ko'
                    ? '미술 작품의 이야기를 감정적이고 매력적으로 전달하며, 개인적인 연결을 만듭니다.'
                    : 'Tells the story of the artwork emotionally and engagingly, creating a personal connection.'}
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-md sm:gap-lg flex-col sm:flex-row">
          <button
            onClick={onCancel}
            className="flex-1 btn-tertiary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            type="button"
            aria-label={language === 'ko' ? '내레이션 스타일 선택 취소' : 'Cancel tone selection'}
          >
            {language === 'ko' ? '취소' : 'Cancel'}
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 btn-primary text-body-sm sm:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
            type="button"
            aria-label={language === 'ko' ? '내레이션 스타일 선택 확인' : 'Confirm tone selection'}
          >
            {language === 'ko' ? '확인' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}
