import { Router, Request, Response } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import { generateNarrative } from '../services/narrativeGeneration'
import { generateAudioGuide } from '../services/audioGeneration'
import { sessionManager } from '../services/sessionManager'
import { validateAudioGenerationRequest } from '../utils/validation'
import { AudioGenerationResponse, ToneType } from '../types/index'
import { createRateLimitMiddleware, audioGenerationLimiter } from '../middleware/rateLimiter'
import { handleError } from '../utils/errors'
import { audioCache } from '../utils/cache'
import { config } from '../config/env'

const router = Router()

/**
 * POST /api/audio/generate
 * Generate audio guide from artwork data and tone preference
 */
router.post(
  '/generate',
  createRateLimitMiddleware(audioGenerationLimiter),
  async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('Audio generation request received:', req.body)

      // Validate request body
      const validation = validateAudioGenerationRequest(req.body)
      if (!validation.valid) {
        console.error('Validation failed:', validation.errors)
        res.status(400).json({
          error: 'INVALID_REQUEST',
          message: validation.errors.join('; '),
        })
        return
      }

      const { sessionId, artwork, tone, language = 'en' } = req.body as {
        sessionId: string
        artwork: any
        tone: ToneType
        language?: 'en' | 'ko'
      }

      console.log('Generating narrative for:', { artwork: artwork.title, tone, language })

      // Create cache key for this artwork + tone + language combination
      const cacheKey = `audio_${artwork.title}_${artwork.artist}_${tone}_${language}`

      // Check if audio is already cached
      const cachedAudioUrl = audioCache.get(cacheKey)
      if (cachedAudioUrl) {
        console.log('Using cached audio')
        res.json({
          audioUrl: cachedAudioUrl,
          duration: 90, // Approximate duration
          sections: {
            main: { start: 0, end: 60 },
            appreciationPoints: { start: 60, end: 75 },
            artistStory: { start: 75, end: 90 },
          },
        })
        return
      }

      // Get or create session
      let session = sessionManager.getSession(sessionId)
      if (!session) {
        // Create new session if it doesn't exist
        console.log('Creating new session:', sessionId)
        // Set the sessionId in artwork before creating session
        artwork.sessionId = sessionId
        session = sessionManager.createSession(artwork)
      }

      // Update tone preference
      sessionManager.updateUserPreferences(sessionId, tone)

      // Generate narrative for the selected tone
      console.log('Calling generateNarrative...')
      const narrativeResponse = await generateNarrative(artwork, tone, language)
      console.log('Narrative generated:', narrativeResponse)

      // Generate audio guide
      console.log('Calling generateAudioGuide...')
      const audioResult = await generateAudioGuide(narrativeResponse.narrative, sessionId, language, tone)
      console.log('Audio generated:', audioResult)

      // Cache the audio URL
      audioCache.set(cacheKey, audioResult.audioUrl, 7200000) // 2 hour TTL

      // Update session with audio guide data
      const audioGuideData = {
        sessionId,
        audioUrl: audioResult.audioUrl,
        duration: audioResult.duration,
        tone,
        sections: audioResult.sections,
        generatedAt: new Date().toISOString(),
      }

      sessionManager.updateSessionAudioGuide(sessionId, audioGuideData)

      const response: AudioGenerationResponse = {
        audioUrl: audioResult.audioUrl,
        duration: audioResult.duration,
        sections: audioResult.sections,
      }

      console.log('Sending response:', response)
      res.json(response)
    } catch (error) {
      console.error('Audio generation error:', error)
      handleError(error, res)
    }
  }
)

/**
 * GET /api/audio/file/:sessionId/:filename
 * Serve audio file
 */
router.get('/file/:sessionId/:filename', async (req: Request, res: Response): Promise<void> => {
  try {
    const { filename } = req.params

    console.log(`Audio file request: ${filename}`)

    // Validate filename to prevent directory traversal
    if (filename.includes('..') || filename.includes('/')) {
      res.status(400).json({ error: 'Invalid filename' })
      return
    }

    // Resolve to absolute path
    const uploadDir = path.resolve(config.UPLOAD_DIR)
    const filePath = path.join(uploadDir, filename)

    console.log(`Resolved path: ${filePath}`)
    console.log(`Upload dir: ${uploadDir}`)

    // Verify the resolved path is within the upload directory
    if (!filePath.startsWith(uploadDir)) {
      res.status(400).json({ error: 'Invalid file path' })
      return
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error(`Audio file not found: ${filePath}`)
      res.status(404).json({ error: 'Audio file not found' })
      return
    }

    console.log(`File found, size: ${fs.statSync(filePath).size}`)

    // Get file stats
    const stat = fs.statSync(filePath)
    const fileSize = stat.size

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range')

    // Handle range requests for seeking
    const range = req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': 'audio/mpeg',
        'Access-Control-Allow-Origin': '*',
      })
      fs.createReadStream(filePath, { start, end }).pipe(res)
    } else {
      console.log(`Sending audio file: ${filePath}, size: ${fileSize}`)
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg',
        'Accept-Ranges': 'bytes',
        'Access-Control-Allow-Origin': '*',
      })
      fs.createReadStream(filePath).pipe(res)
    }
  } catch (error) {
    console.error('Audio file error:', error)
    handleError(error, res)
  }
})

export default router
