import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ArtworkData, AudioGuideData, ToneType, SessionData } from './types'

type Language = 'en' | 'ko'

interface AppState {
  sessionId: string | null
  artwork: ArtworkData | null
  audioGuide: AudioGuideData | null
  preferredTone: ToneType
  language: Language
  isLoading: boolean
  error: string | null
  navigationHistory: string[]

  // Actions
  setSessionId: (id: string) => void
  setArtwork: (artwork: ArtworkData) => void
  setAudioGuide: (guide: AudioGuideData) => void
  setPreferredTone: (tone: ToneType) => void
  setLanguage: (language: Language) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  pushHistory: (path: string) => void
  popHistory: () => string | null
  resetSession: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      sessionId: null,
      artwork: null,
      audioGuide: null,
      preferredTone: 'curator',
      language: 'en',
      isLoading: false,
      error: null,
      navigationHistory: ['/'],

      setSessionId: (id: string) => set({ sessionId: id }),
      setArtwork: (artwork: ArtworkData) => set({ artwork }),
      setAudioGuide: (guide: AudioGuideData) => set({ audioGuide: guide }),
      setPreferredTone: (tone: ToneType) => set({ preferredTone: tone }),
      setLanguage: (language: Language) => set({ language }),
      setIsLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
      pushHistory: (path: string) => {
        const history = get().navigationHistory
        set({ navigationHistory: [...history, path] })
      },
      popHistory: () => {
        const history = get().navigationHistory
        if (history.length > 1) {
          const newHistory = history.slice(0, -1)
          set({ navigationHistory: newHistory })
          return newHistory[newHistory.length - 1]
        }
        return null
      },
      resetSession: () =>
        set({
          sessionId: null,
          artwork: null,
          audioGuide: null,
          error: null,
          navigationHistory: ['/'],
        }),
    }),
    {
      name: 'artwhisper-store',
      partialize: (state) => ({
        preferredTone: state.preferredTone,
        language: state.language,
        navigationHistory: state.navigationHistory,
      }),
    }
  )
)
