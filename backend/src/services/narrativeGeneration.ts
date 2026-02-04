import axios from 'axios'
import { ArtworkData, ToneType } from '../types/index'
import { config } from '../config/env'

export interface NarrativeStructure {
  main: string
  appreciationPoints: string
  artistStory: string
}

interface NarrativeResponse {
  narrative: NarrativeStructure
  estimatedDuration: number
}

/**
 * Calculate estimated audio duration in seconds based on word count
 * Average speaking rate: ~150 words per minute
 */
function estimateDuration(text: string): number {
  const wordCount = text.split(/\s+/).length
  const durationSeconds = (wordCount / 150) * 60
  return Math.round(durationSeconds)
}

/**
 * Ensure narrative fits within 60-120 second duration
 * Adjusts content if needed to fit target duration
 */
function adjustNarrativeLength(narrative: NarrativeStructure, targetMin: number = 60, targetMax: number = 120): NarrativeStructure {
  const fullText = `${narrative.main} ${narrative.appreciationPoints} ${narrative.artistStory}`
  const currentDuration = estimateDuration(fullText)

  // If within target range, return as-is
  if (currentDuration >= targetMin && currentDuration <= targetMax) {
    return narrative
  }

  // If too long, trim sections proportionally
  if (currentDuration > targetMax) {
    const ratio = targetMax / currentDuration
    return {
      main: trimText(narrative.main, ratio),
      appreciationPoints: trimText(narrative.appreciationPoints, ratio),
      artistStory: trimText(narrative.artistStory, ratio),
    }
  }

  // If too short, expand sections (this is less critical)
  return narrative
}

/**
 * Trim text to approximately target ratio while preserving sentences
 */
function trimText(text: string, ratio: number): string {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text]
  const targetCount = Math.max(1, Math.ceil(sentences.length * ratio))
  return sentences.slice(0, targetCount).join('').trim()
}

/**
 * Generate curator tone narrative (formal, informative)
 */
function generateCuratorPrompt(artwork: ArtworkData, language: 'en' | 'ko' = 'en'): string {
  if (language === 'ko') {
    return `당신은 박물관 방문객을 위한 오디오 가이드를 작성하는 큐레이터입니다. 다음 미술 작품에 대한 구조화된 오디오 가이드를 생성하세요:

제목: ${artwork.title}
작가: ${artwork.artist}
연도: ${artwork.year}
유형: ${artwork.type}
설명: ${artwork.description}

전문적이고 정보적인 오디오 가이드를 세 섹션으로 나누어 작성하세요:

1. 주요 설명 (40-50초): 작품의 역사적 의의와 예술 기법에 대한 형식적이고 존경스러운 맥락을 제공하세요. 박물관 환경에 적합한 정교한 언어를 사용하세요.

2. 감상 포인트 (10-15초): 관람객이 주목해야 할 2-3가지 핵심 요소를 강조하세요 - 구성, 색상 사용, 상징성 또는 기술적 숙련도.

3. 작가의 이야기 (10-15초): 작가의 관련 전기 정보와 예술적 맥락을 공유하세요.

다음 정확한 구조로 JSON 형식으로 응답하세요:
{
  "main": "...",
  "appreciationPoints": "...",
  "artistStory": "..."
}

각 섹션은 오디오 내레이션에 적합한 완전하고 흐르는 내러티브여야 합니다. 총 지속 시간은 정상 속도로 읽을 때 60-120초여야 합니다.`
  }

  return `You are an art curator writing an audio guide for a museum visitor. Generate a structured audio guide for the following artwork:

Title: ${artwork.title}
Artist: ${artwork.artist}
Year: ${artwork.year}
Type: ${artwork.type}
Description: ${artwork.description}

Create a professional, informative audio guide with three sections:

1. MAIN EXPLANATION (40-50 seconds): Provide formal, respectful context about the artwork, its historical significance, and artistic techniques. Use sophisticated language appropriate for a museum setting.

2. APPRECIATION POINTS (10-15 seconds): Highlight 2-3 key elements viewers should notice - composition, color use, symbolism, or technical mastery.

3. ARTIST'S STORY (10-15 seconds): Share relevant biographical information about the artist and their artistic context.

Format your response as JSON with this exact structure:
{
  "main": "...",
  "appreciationPoints": "...",
  "artistStory": "..."
}

Ensure each section is a complete, flowing narrative suitable for audio narration. Total duration should be 60-120 seconds when read aloud at normal pace.`
}

/**
 * Generate storyteller tone narrative (emotional, conversational)
 */
function generateStorytellerPrompt(artwork: ArtworkData, language: 'en' | 'ko' = 'en'): string {
  if (language === 'ko') {
    return `당신은 박물관 방문객을 위한 매력적인 오디오 가이드를 만드는 열정적인 스토리텔러입니다. 다음 미술 작품에 대한 대화체이고 감정적으로 매력적인 오디오 가이드를 생성하세요:

제목: ${artwork.title}
작가: ${artwork.artist}
연도: ${artwork.year}
유형: ${artwork.type}
설명: ${artwork.description}

세 섹션으로 나누어 매력적인 오디오 가이드를 만드세요:

1. 주요 설명 (40-50초): 이 미술 작품의 이야기를 대화체이고 매력적인 방식으로 전달하세요. 생생한 언어와 감정적 연결을 사용하세요. 청취자가 작가의 의도와 작품의 영향을 느끼도록 도와주세요.

2. 감상 포인트 (10-15초): 이 미술 작품을 특별하게 만드는 2-3가지 매력적인 세부 사항을 공유하세요 - 흥미로운 사실, 숨겨진 의미, 또는 놀라운 기법.

3. 작가의 이야기 (10-15초): 작가의 개인적인 여정과 이 작품을 만들도록 영감을 준 것을 공유하세요. 공감할 수 있고 인간적으로 만드세요.

다음 정확한 구조로 JSON 형식으로 응답하세요:
{
  "main": "...",
  "appreciationPoints": "...",
  "artistStory": "..."
}

대화체 언어, 축약형, 감정적 톤을 사용하세요. 총 지속 시간은 정상 속도로 읽을 때 60-120초여야 합니다.`
  }

  return `You are a passionate storyteller creating an engaging audio guide for a museum visitor. Generate a conversational, emotionally engaging audio guide for the following artwork:

Title: ${artwork.title}
Artist: ${artwork.artist}
Year: ${artwork.year}
Type: ${artwork.type}
Description: ${artwork.description}

Create an engaging audio guide with three sections:

1. MAIN EXPLANATION (40-50 seconds): Tell the story behind this artwork in a conversational, engaging way. Use vivid language and emotional connection. Help the listener feel the artist's intent and the artwork's impact.

2. APPRECIATION POINTS (10-15 seconds): Share 2-3 fascinating details that make this artwork special - interesting facts, hidden meanings, or surprising techniques that will delight the listener.

3. ARTIST'S STORY (10-15 seconds): Share the artist's personal journey and what inspired them to create this work. Make it relatable and human.

Format your response as JSON with this exact structure:
{
  "main": "...",
  "appreciationPoints": "...",
  "artistStory": "..."
}

Ensure each section is a complete, flowing narrative suitable for audio narration. Use conversational language, contractions, and emotional tone. Total duration should be 60-120 seconds when read aloud at normal pace.`
}

/**
 * Call Gemini API to generate narrative
 */
async function callLLMAPI(prompt: string): Promise<string> {
  try {
    const response = await axios.post(
      `${config.LLM_API_URL}?key=${config.LLM_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    const content = response.data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!content) {
      throw new Error('No content in Gemini API response')
    }

    return content
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Gemini API error: ${errorMessage}`)
  }
}

/**
 * Parse LLM response and extract narrative structure
 */
function parseNarrativeResponse(response: string): NarrativeStructure {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in response')
    }

    const parsed = JSON.parse(jsonMatch[0])

    if (!parsed.main || !parsed.appreciationPoints || !parsed.artistStory) {
      throw new Error('Missing required narrative sections')
    }

    return {
      main: parsed.main.trim(),
      appreciationPoints: parsed.appreciationPoints.trim(),
      artistStory: parsed.artistStory.trim(),
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Failed to parse narrative response: ${errorMessage}`)
  }
}

/**
 * Generate narrative for artwork in specified tone
 */
export async function generateNarrative(artwork: ArtworkData, tone: ToneType, language: 'en' | 'ko' = 'en'): Promise<NarrativeResponse> {
  // Select prompt based on tone
  const prompt = tone === 'curator' ? generateCuratorPrompt(artwork, language) : generateStorytellerPrompt(artwork, language)

  // Call LLM API
  const llmResponse = await callLLMAPI(prompt)

  // Parse response
  const narrative = parseNarrativeResponse(llmResponse)

  // Adjust narrative length to fit 60-120 second target
  const adjustedNarrative = adjustNarrativeLength(narrative)

  // Calculate estimated duration
  const fullText = `${adjustedNarrative.main} ${adjustedNarrative.appreciationPoints} ${adjustedNarrative.artistStory}`
  const estimatedDuration = estimateDuration(fullText)

  return {
    narrative: adjustedNarrative,
    estimatedDuration,
  }
}

/**
 * Generate narrative for both tones (for comparison or caching)
 */
export async function generateNarrativeBothTones(artwork: ArtworkData): Promise<{
  curator: NarrativeResponse
  storyteller: NarrativeResponse
}> {
  const [curatorResult, storytellerResult] = await Promise.all([
    generateNarrative(artwork, 'curator'),
    generateNarrative(artwork, 'storyteller'),
  ])

  return {
    curator: curatorResult,
    storyteller: storytellerResult,
  }
}

/**
 * Validate narrative structure
 */
export function validateNarrative(narrative: NarrativeStructure): void {
  if (!narrative.main || narrative.main.trim().length === 0) {
    throw new Error('Main narrative section is empty')
  }

  if (!narrative.appreciationPoints || narrative.appreciationPoints.trim().length === 0) {
    throw new Error('Appreciation points section is empty')
  }

  if (!narrative.artistStory || narrative.artistStory.trim().length === 0) {
    throw new Error('Artist story section is empty')
  }

  // Check minimum length (at least 100 characters total)
  const totalLength = narrative.main.length + narrative.appreciationPoints.length + narrative.artistStory.length
  if (totalLength < 100) {
    throw new Error('Narrative is too short')
  }
}
