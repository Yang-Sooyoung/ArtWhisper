import * as textToSpeech from '@google-cloud/text-to-speech'
import * as fs from 'fs'
import * as path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { config } from '../config/env'
import { NarrativeStructure } from './narrativeGeneration'

interface AudioSectionTimings {
  main: { start: number; end: number }
  appreciationPoints: { start: number; end: number }
  artistStory: { start: number; end: number }
}

interface AudioGenerationResult {
  audioUrl: string
  duration: number
  sections: AudioSectionTimings
  filePath: string
}

/**
 * Initialize Google Cloud Text-to-Speech client (or use mock in development)
 */
function initializeTTSClient(): textToSpeech.TextToSpeechClient {
  const keyFilePath = config.GOOGLE_CLOUD_KEY_FILE

  // Use mock in development if credentials are not available
  if (config.NODE_ENV === 'development' && !keyFilePath) {
    return null as any
  }

  if (!keyFilePath) {
    throw new Error('GOOGLE_CLOUD_KEY_FILE environment variable is not set')
  }

  return new textToSpeech.TextToSpeechClient({
    keyFilename: keyFilePath,
  })
}

/**
 * Parse MP3 file to get accurate duration
 */
function getMP3Duration(buffer: Buffer): number {
  // MP3 frame header format:
  // FFFB (sync word + MPEG1 Layer3)
  // Then bitrate and sample rate info
  
  let frameCount = 0
  let offset = 0
  
  // Skip ID3v2 tag if present
  if (buffer.length > 10 && buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) {
    // ID3v2 header: "ID3" + version (2 bytes) + flags (1 byte) + size (4 bytes, synchsafe)
    const size = ((buffer[6] & 0x7f) << 21) | ((buffer[7] & 0x7f) << 14) | ((buffer[8] & 0x7f) << 7) | (buffer[9] & 0x7f)
    offset = 10 + size
  }
  
  // Bitrates for MPEG1 Layer3 (in kbps)
  const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
  
  // Sample rates for MPEG1 (in Hz)
  const sampleRates = [44100, 48000, 32000, 0]
  
  // Frame size calculation: samples per frame = 1152 for MPEG1 Layer3
  const samplesPerFrame = 1152
  
  let totalDuration = 0
  
  // Parse frames
  while (offset < buffer.length - 4) {
    // Look for frame sync (0xFFF with 3 bits set)
    if ((buffer[offset] === 0xFF) && ((buffer[offset + 1] & 0xE0) === 0xE0)) {
      // Found frame header
      const header = (buffer[offset] << 24) | (buffer[offset + 1] << 16) | (buffer[offset + 2] << 8) | buffer[offset + 3]
      
      // Extract bitrate index (bits 12-15)
      const bitrateIndex = (header >> 12) & 0x0F
      const bitrate = bitrates[bitrateIndex]
      
      // Extract sample rate index (bits 10-11)
      const sampleRateIndex = (header >> 10) & 0x03
      const sampleRate = sampleRates[sampleRateIndex]
      
      if (bitrate === 0 || sampleRate === 0) {
        offset++
        continue
      }
      
      // Calculate frame size: (144 * bitrate / samplerate) + padding
      const padding = (header >> 9) & 0x01
      const frameSize = Math.floor((144 * bitrate * 1000) / sampleRate) + padding
      
      // Add frame duration
      totalDuration += (samplesPerFrame / sampleRate)
      
      offset += frameSize
      frameCount++
    } else {
      offset++
    }
  }
  
  return totalDuration
}

/**
 * Convert text to audio using Google Cloud TTS
 * Returns audio content as buffer and duration in seconds
 */
async function textToAudio(
  text: string,
  client: textToSpeech.TextToSpeechClient,
  language: 'en' | 'ko' = 'en',
  tone: 'curator' | 'storyteller' = 'curator',
  retries: number = 3
): Promise<{ audioContent: Buffer; duration: number }> {
  // If client is not available, generate a valid MP3 file
  if (!client) {
    console.log('TTS client not available, generating mock MP3...')
    // Generate a valid MP3 file with ID3 tags
    const mockMP3 = generateValidMP3()
    // Mock MP3 is about 85KB, at 128kbps = ~5.3 seconds
    return {
      audioContent: mockMP3,
      duration: 5,
    }
  }

  let lastError: Error | null = null

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      // Select voice based on language and tone
      let voiceName: string
      let languageCode: string

      if (language === 'ko') {
        languageCode = 'ko-KR'
        // Korean voices: Neural2-A (female), Neural2-B (male), Neural2-C (female)
        voiceName = tone === 'curator' ? 'ko-KR-Neural2-B' : 'ko-KR-Neural2-A' // Male for curator, Female for storyteller
      } else {
        languageCode = 'en-US'
        // English voices: Neural2-A (female), Neural2-C (male), Neural2-E (female), Neural2-F (male)
        voiceName = tone === 'curator' ? 'en-US-Neural2-C' : 'en-US-Neural2-A' // Male for curator, Female for storyteller
      }

      const request = {
        input: { text },
        voice: {
          languageCode,
          name: voiceName,
        },
        audioConfig: {
          audioEncoding: textToSpeech.protos.google.cloud.texttospeech.v1.AudioEncoding.MP3,
          pitch: tone === 'storyteller' ? 0.5 : 0, // Slightly higher pitch for storyteller
          speakingRate: tone === 'storyteller' ? 1.1 : 1.0, // Slightly faster for storyteller
        },
      }

      const [response] = await client.synthesizeSpeech(request)
      const audioContent = response.audioContent

      if (!audioContent) {
        throw new Error('No audio content in TTS response')
      }

      const audioBuffer = Buffer.from(audioContent as Uint8Array)
      
      // Calculate duration by parsing MP3 file
      const duration = getMP3Duration(audioBuffer)

      console.log(`TTS audio generated: text length=${text.length}, buffer size=${audioBuffer.length}, duration=${duration.toFixed(2)}s, tone=${tone}`)

      return {
        audioContent: audioBuffer,
        duration,
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      // If it's the last attempt, throw the error
      if (attempt === retries - 1) {
        throw new Error(`TTS API error after ${retries} attempts: ${lastError.message}`)
      }

      // Wait before retrying (exponential backoff)
      const delayMs = Math.pow(2, attempt) * 1000
      await new Promise((resolve) => setTimeout(resolve, delayMs))
    }
  }

  throw lastError || new Error('Unknown TTS error')
}

/**
 * Generate a valid MP3 file with silence
 * This is used when TTS API is not available
 */
function generateValidMP3(): Buffer {
  // MP3 frame header for 128kbps, 44.1kHz
  // FFFB = sync word + MPEG1 Layer3 + no CRC
  // 90 = bitrate 128kbps, 44.1kHz
  // 00 = no padding, no private bit
  
  const frames: number[] = []
  
  // Add ID3v2 header (optional but makes it more valid)
  // ID3v2.3 header: "ID3" + version + flags + size
  const id3Header = Buffer.from([
    0x49, 0x44, 0x33, // "ID3"
    0x03, 0x00,       // Version 2.3.0
    0x00,             // Flags
    0x00, 0x00, 0x00, 0x00 // Size (0)
  ])
  
  // Add MP3 frames (silence)
  // Each frame is ~418 bytes for 128kbps MP3
  for (let i = 0; i < 200; i++) {
    frames.push(0xff, 0xfb, 0x90, 0x00) // Frame sync + header
    // Add frame data (silence)
    for (let j = 0; j < 414; j++) {
      frames.push(0x00)
    }
  }
  
  return Buffer.concat([id3Header, Buffer.from(frames)])
}

/**
 * Combine multiple audio sections into a single audio file
 * For now, we'll concatenate the audio buffers
 */
async function combineAudioSections(
  mainAudio: { audioContent: Buffer; duration: number },
  appreciationAudio: { audioContent: Buffer; duration: number },
  artistStoryAudio: { audioContent: Buffer; duration: number }
): Promise<{ combinedAudio: Buffer; timings: AudioSectionTimings }> {
  // Use actual durations from TTS
  const mainDuration = mainAudio.duration
  const appreciationDuration = appreciationAudio.duration
  const artistStoryDuration = artistStoryAudio.duration

  const timings: AudioSectionTimings = {
    main: {
      start: 0,
      end: mainDuration,
    },
    appreciationPoints: {
      start: mainDuration,
      end: mainDuration + appreciationDuration,
    },
    artistStory: {
      start: mainDuration + appreciationDuration,
      end: mainDuration + appreciationDuration + artistStoryDuration,
    },
  }

  console.log('Combining audio sections:', {
    mainDuration: mainDuration.toFixed(2),
    appreciationDuration: appreciationDuration.toFixed(2),
    artistStoryDuration: artistStoryDuration.toFixed(2),
    totalDuration: (mainDuration + appreciationDuration + artistStoryDuration).toFixed(2),
    timings: {
      main: { start: timings.main.start.toFixed(2), end: timings.main.end.toFixed(2) },
      appreciationPoints: { start: timings.appreciationPoints.start.toFixed(2), end: timings.appreciationPoints.end.toFixed(2) },
      artistStory: { start: timings.artistStory.start.toFixed(2), end: timings.artistStory.end.toFixed(2) },
    },
  })

  // Concatenate audio buffers
  const combinedAudio = Buffer.concat([mainAudio.audioContent, appreciationAudio.audioContent, artistStoryAudio.audioContent])

  return {
    combinedAudio,
    timings,
  }
}

/**
 * Save audio file to disk and return file path
 */
function saveAudioFile(audioContent: Buffer, sessionId: string): string {
  // Create uploads directory if it doesn't exist
  const uploadDir = config.UPLOAD_DIR
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

  // Generate unique filename
  const filename = `audio-${sessionId}-${uuidv4()}.mp3`
  const filePath = path.join(uploadDir, filename)

  // Write audio file
  fs.writeFileSync(filePath, audioContent)

  return filePath
}

/**
 * Generate URL for audio file (for serving to frontend)
 */
function generateAudioUrl(filePath: string, sessionId: string): string {
  // In production, this would be a signed URL from cloud storage
  // For now, return a relative path that can be served by the backend
  const filename = path.basename(filePath)
  return `/api/audio/file/${sessionId}/${filename}`
}

/**
 * Generate audio guide from narrative structure
 * Creates separate audio for each section and combines them
 */
export async function generateAudioGuide(
  narrative: NarrativeStructure,
  sessionId: string,
  language: 'en' | 'ko' = 'en',
  tone: 'curator' | 'storyteller' = 'curator',
  retries: number = 3
): Promise<AudioGenerationResult> {
  let client: textToSpeech.TextToSpeechClient | null = null

  try {
    // Initialize TTS client
    client = initializeTTSClient()

    // Generate audio for each section in parallel
    const [mainAudio, appreciationAudio, artistStoryAudio] = await Promise.all([
      textToAudio(narrative.main, client, language, tone, retries),
      textToAudio(narrative.appreciationPoints, client, language, tone, retries),
      textToAudio(narrative.artistStory, client, language, tone, retries),
    ])

    // Combine audio sections
    const { combinedAudio, timings } = await combineAudioSections(
      mainAudio,
      appreciationAudio,
      artistStoryAudio
    )

    // Calculate total duration
    const totalDuration = timings.artistStory.end

    // Save audio file
    const filePath = saveAudioFile(combinedAudio, sessionId)

    // Generate URL
    const audioUrl = generateAudioUrl(filePath, sessionId)

    console.log('Audio guide generated:', { totalDuration, timings, tone })

    return {
      audioUrl,
      duration: totalDuration,
      sections: timings,
      filePath,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Audio generation failed: ${errorMessage}`)
  }
}

/**
 * Generate audio for a single section (for supplementary playback)
 */
export async function generateSectionAudio(
  text: string,
  sessionId: string,
  sectionName: string,
  language: 'en' | 'ko' = 'en',
  tone: 'curator' | 'storyteller' = 'curator',
  retries: number = 3
): Promise<{ audioUrl: string; duration: number; filePath: string }> {
  let client: textToSpeech.TextToSpeechClient | null = null

  try {
    // Initialize TTS client
    client = initializeTTSClient()

    // Generate audio
    const { audioContent, duration } = await textToAudio(text, client, language, tone, retries)

    // Save audio file
    const filename = `audio-${sessionId}-${sectionName}-${uuidv4()}.mp3`
    const uploadDir = config.UPLOAD_DIR
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const filePath = path.join(uploadDir, filename)
    fs.writeFileSync(filePath, audioContent)

    // Generate URL
    const audioUrl = generateAudioUrl(filePath, sessionId)

    return {
      audioUrl,
      duration,
      filePath,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Section audio generation failed: ${errorMessage}`)
  }
}

/**
 * Clean up audio files (for session cleanup)
 */
export function cleanupAudioFiles(filePaths: string[]): void {
  for (const filePath of filePaths) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
    } catch (error) {
      console.error(`Failed to delete audio file ${filePath}:`, error)
    }
  }
}

/**
 * Validate audio file exists and is readable
 */
export function validateAudioFile(filePath: string): boolean {
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile()
  } catch {
    return false
  }
}
