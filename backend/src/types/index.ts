export type ArtworkType = 'painting' | 'sculpture' | 'installation' | 'photograph' | 'other'

export type ToneType = 'curator' | 'storyteller'

export interface ArtworkData {
  sessionId: string
  title: string
  artist: string
  year: string
  type: ArtworkType
  description: string
  imageUrl: string
  confidence: number
  extractedText?: string
}

export interface AudioSection {
  start: number
  end: number
}

export interface AudioGuideData {
  sessionId: string
  audioUrl: string
  duration: number
  tone: ToneType
  sections: {
    main: AudioSection
    appreciationPoints: AudioSection
    artistStory: AudioSection
  }
  generatedAt: string
}

export interface SessionData {
  sessionId: string
  artwork: ArtworkData
  audioGuide: AudioGuideData
  userPreferences: {
    preferredTone: ToneType
  }
  createdAt: string
  completedAt?: string
}

export interface RecognitionResponse {
  sessionId: string
  artwork: ArtworkData
  confidence: number
}

export interface AudioGenerationResponse {
  audioUrl: string
  duration: number
  sections: {
    main: AudioSection
    appreciationPoints: AudioSection
    artistStory: AudioSection
  }
}

export interface ApiError {
  code: string
  message: string
  statusCode: number
}
