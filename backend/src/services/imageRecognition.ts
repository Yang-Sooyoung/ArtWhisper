import * as vision from '@google-cloud/vision'
import axios from 'axios'
import { ArtworkData, ArtworkType } from '../types/index'
import { config } from '../config/env'
import { v4 as uuidv4 } from 'uuid'

// Initialize Vision API client (or use mock in development)
let visionClient: vision.ImageAnnotatorClient | null = null

function getVisionClient(): vision.ImageAnnotatorClient {
  if (!visionClient) {
    if (config.NODE_ENV === 'development' && !config.GOOGLE_CLOUD_KEY_FILE) {
      // Return a mock client for development
      return null as any
    }
    visionClient = new vision.ImageAnnotatorClient({
      projectId: config.GOOGLE_CLOUD_PROJECT_ID,
      keyFilename: config.GOOGLE_CLOUD_KEY_FILE,
    })
  }
  return visionClient
}

interface VisionResponse {
  labels: Array<{ description: string; confidence: number }>
  text: string
  confidence: number
}

/**
 * Detect artwork type from image labels
 */
function detectArtworkType(labels: Array<{ description: string; confidence: number }>): ArtworkType {
  const typeKeywords: Record<string, ArtworkType> = {
    painting: 'painting',
    sculpture: 'sculpture',
    statue: 'sculpture',
    installation: 'installation',
    photograph: 'photograph',
    photo: 'photograph',
    drawing: 'painting',
    print: 'painting',
  }

  for (const label of labels) {
    const lowerDesc = label.description.toLowerCase()
    for (const [keyword, type] of Object.entries(typeKeywords)) {
      if (lowerDesc.includes(keyword)) {
        return type
      }
    }
  }

  return 'other'
}

/**
 * Translate artwork title and artist to Korean using Gemini API
 */
async function translateToKorean(title: string, artist: string): Promise<{ title: string; artist: string }> {
  // Don't translate if already unknown or default values
  if (title === 'Untitled Artwork' || title === 'Unknown' || artist === 'Unknown Artist' || artist === 'Unknown') {
    return { title, artist }
  }

  try {
    const prompt = `Translate the following artwork information to Korean. Return ONLY a JSON object with "title" and "artist" fields. Keep the JSON structure exactly as shown:
{"title": "Korean translation of title", "artist": "Korean translation of artist"}

Title: ${title}
Artist: ${artist}`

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
          temperature: 0.3,
          maxOutputTokens: 200,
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
      throw new Error('No content in translation response')
    }

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in translation response')
    }

    const parsed = JSON.parse(jsonMatch[0])
    return {
      title: parsed.title || title,
      artist: parsed.artist || artist,
    }
  } catch (error) {
    console.error('Translation error:', error)
    // Return original if translation fails
    return { title, artist }
  }
}

/**
 * Analyze image using Gemini API to extract artwork information
 */
async function analyzeImageWithGemini(imageBuffer: Buffer, language: 'en' | 'ko' = 'en'): Promise<{
  title: string
  artist: string
  year: string
  description: string
  type: ArtworkType
}> {
  try {
    // Convert image buffer to base64
    const base64Image = imageBuffer.toString('base64')

    const prompt = language === 'ko'
      ? `이 미술 작품 이미지를 분석하고 다음 정보를 JSON 형식으로 제공하세요:
{
  "title": "작품 제목 또는 보이지 않으면 'Unknown'",
  "artist": "작가 이름 또는 보이지 않으면 'Unknown'",
  "year": "제작 연도 또는 알 수 없으면 현재 연도",
  "description": "작품에 대한 간단한 설명",
  "type": "painting, sculpture, photograph, drawing, 또는 other"
}

간결하고 정확하게 작성하세요. 정보를 결정할 수 없으면 합리적인 기본값을 사용하세요.`
      : `Analyze this artwork image and provide the following information in JSON format:
{
  "title": "artwork title or 'Unknown' if not visible",
  "artist": "artist name or 'Unknown' if not visible",
  "year": "year created or current year if unknown",
  "description": "brief description of the artwork",
  "type": "painting, sculpture, photograph, drawing, or other"
}

Be concise and accurate. If you cannot determine information, use reasonable defaults.`

    const response = await axios.post(
      `${config.LLM_API_URL}?key=${config.LLM_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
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

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in Gemini response')
    }

    const parsed = JSON.parse(jsonMatch[0])

    return {
      title: parsed.title || 'Untitled Artwork',
      artist: parsed.artist || 'Unknown Artist',
      year: parsed.year || new Date().getFullYear().toString(),
      description: parsed.description || 'An artwork',
      type: (parsed.type?.toLowerCase() as ArtworkType) || 'other',
    }
  } catch (error) {
    console.error('Gemini image analysis error:', error)
    // Return default values if Gemini fails
    return {
      title: 'Untitled Artwork',
      artist: 'Unknown Artist',
      year: new Date().getFullYear().toString(),
      description: 'An artwork',
      type: 'other',
    }
  }
}

/**
 * Analyze image using Google Cloud Vision API
 */
async function analyzeImage(imageBuffer: Buffer): Promise<VisionResponse> {
  try {
    const client = getVisionClient()
    const request = {
      image: {
        content: imageBuffer,
      },
      features: [
        { type: 'LABEL_DETECTION' },
        { type: 'TEXT_DETECTION' },
        { type: 'OBJECT_LOCALIZATION' },
      ],
    }

    const [result] = await client.annotateImage(request)

    const labels = (result.labelAnnotations || []).map((label: any) => ({
      description: label.description || '',
      confidence: label.score || 0,
    }))

    const text = result.fullTextAnnotation?.text || ''

    // Calculate overall confidence based on label confidence
    const confidence = labels.length > 0 ? labels[0].confidence : 0

    return {
      labels,
      text,
      confidence,
    }
  } catch (error) {
    throw new Error(`Vision API error: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Recognize artwork from image buffer
 */
export async function recognizeArtwork(imageBuffer: Buffer, language: 'en' | 'ko' = 'en'): Promise<ArtworkData> {
  const sessionId = uuidv4()

  try {
    // Analyze image with Gemini API to get artwork information
    console.log(`Analyzing image with Gemini API (language: ${language})...`)
    let geminiAnalysis = await analyzeImageWithGemini(imageBuffer, language)

    // If Korean is requested and we got valid (non-unknown) results, translate them
    if (language === 'ko' && geminiAnalysis.title !== 'Untitled Artwork' && geminiAnalysis.artist !== 'Unknown Artist') {
      console.log('Translating artwork information to Korean...')
      const translated = await translateToKorean(geminiAnalysis.title, geminiAnalysis.artist)
      geminiAnalysis = {
        ...geminiAnalysis,
        title: translated.title,
        artist: translated.artist,
      }
    }

    // Create artwork data object
    const artwork: ArtworkData = {
      sessionId,
      title: geminiAnalysis.title,
      artist: geminiAnalysis.artist,
      year: geminiAnalysis.year,
      type: geminiAnalysis.type,
      description: geminiAnalysis.description,
      imageUrl: '', // Will be set by caller if needed
      confidence: 0.9, // Gemini provides good confidence
      extractedText: geminiAnalysis.description,
    }

    console.log('Artwork recognized:', artwork)
    return artwork
  } catch (error) {
    console.error('Error recognizing artwork:', error)
    // Fallback to Vision API if Gemini fails
    try {
      const visionResponse = await analyzeImage(imageBuffer)

      if (visionResponse.confidence < 0.3) {
        throw new Error('LOW_CONFIDENCE: Could not confidently identify the artwork. Please ensure the entire artwork is visible and well-lit.')
      }

      const artworkType = detectArtworkType(visionResponse.labels)

      const artwork: ArtworkData = {
        sessionId,
        title: 'Untitled Artwork',
        artist: 'Unknown Artist',
        year: new Date().getFullYear().toString(),
        type: artworkType,
        description: visionResponse.labels.map((l) => l.description).join(', '),
        imageUrl: '',
        confidence: visionResponse.confidence,
        extractedText: visionResponse.text,
      }

      return artwork
    } catch (fallbackError) {
      throw new Error(`Failed to recognize artwork: ${fallbackError instanceof Error ? fallbackError.message : 'Unknown error'}`)
    }
  }
}

/**
 * Validate image buffer
 */
export function validateImageBuffer(buffer: Buffer, maxSize: number = config.MAX_FILE_SIZE): void {
  if (!buffer || buffer.length === 0) {
    throw new Error('INVALID_IMAGE: Image buffer is empty')
  }

  if (buffer.length > maxSize) {
    throw new Error(`INVALID_IMAGE: Image size exceeds maximum allowed size of ${maxSize} bytes`)
  }

  // Check for valid image magic numbers
  const validMagicNumbers = [
    [0xff, 0xd8, 0xff], // JPEG
    [0x89, 0x50, 0x4e, 0x47], // PNG
    [0x47, 0x49, 0x46], // GIF
    [0x52, 0x49, 0x46, 0x46], // WebP
  ]

  const isValidImage = validMagicNumbers.some((magic) =>
    magic.every((byte, index) => buffer[index] === byte)
  )

  if (!isValidImage) {
    throw new Error('INVALID_IMAGE: File is not a valid image format (JPEG, PNG, GIF, or WebP)')
  }
}
