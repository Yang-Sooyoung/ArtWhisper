import { Router, Request, Response } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { uploadImageMiddleware, compressUploadedImage, validateUploadedImage } from '../middleware/uploadHandler'
import { recognizeArtwork, validateImageBuffer } from '../services/imageRecognition'
import { sessionManager } from '../services/sessionManager'
import { RecognitionResponse } from '../types/index'
import { createRateLimitMiddleware, recognitionLimiter } from '../middleware/rateLimiter'
import { handleError } from '../utils/errors'
import { imageCache } from '../utils/cache'
import { config } from '../config/env'

const router = Router()

/**
 * POST /api/artwork/recognize
 * Process uploaded image and extract artwork information
 */
router.post(
  '/recognize',
  createRateLimitMiddleware(recognitionLimiter),
  uploadImageMiddleware,
  validateUploadedImage,
  compressUploadedImage,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'No image file provided',
        })
        return
      }

      // Validate image buffer
      validateImageBuffer(req.file.buffer)

      // Get language from query parameter
      const language = (req.query.language as string) || 'en'

      // Create cache key from image hash and language
      const cacheKey = `image_${(req.file as any).hash}_${language}`

      // Check if this image has been processed before
      const cachedResult = imageCache.get(cacheKey)
      if (cachedResult) {
        // Return cached recognition result
        const artwork = JSON.parse(cachedResult.toString())
        sessionManager.createSession(artwork)

        const response: RecognitionResponse = {
          sessionId: artwork.sessionId,
          artwork,
          confidence: artwork.confidence,
        }

        res.json(response)
        return
      }

      // Recognize artwork with language
      const artwork = await recognizeArtwork(req.file.buffer, language as 'en' | 'ko')

      // Save image file and set imageUrl
      const uploadDir = path.resolve(config.UPLOAD_DIR)
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      const imageFilename = `image-${artwork.sessionId}-${uuidv4()}.jpg`
      const imagePath = path.join(uploadDir, imageFilename)
      fs.writeFileSync(imagePath, req.file.buffer)

      // Set image URL
      artwork.imageUrl = `/api/artwork/image/${artwork.sessionId}/${imageFilename}`

      // Cache the compressed image and recognition result
      imageCache.set(cacheKey, Buffer.from(JSON.stringify(artwork)), 3600000) // 1 hour TTL

      // Create session with artwork data
      sessionManager.createSession(artwork)

      const response: RecognitionResponse = {
        sessionId: artwork.sessionId,
        artwork,
        confidence: artwork.confidence,
      }

      res.json(response)
    } catch (error) {
      handleError(error, res)
    }
  }
)

/**
 * GET /api/artwork/image/:sessionId/:filename
 * Serve artwork image
 */
router.get('/image/:sessionId/:filename', async (req: Request, res: Response): Promise<void> => {
  try {
    const { filename } = req.params

    // Validate filename to prevent directory traversal
    if (filename.includes('..') || filename.includes('/')) {
      res.status(400).json({ error: 'Invalid filename' })
      return
    }

    // Resolve to absolute path
    const uploadDir = path.resolve(config.UPLOAD_DIR)
    const filePath = path.join(uploadDir, filename)

    // Verify the resolved path is within the upload directory
    if (!filePath.startsWith(uploadDir)) {
      res.status(400).json({ error: 'Invalid file path' })
      return
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Image file not found' })
      return
    }

    // Get file stats
    const stat = fs.statSync(filePath)
    const fileSize = stat.size

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    // Send file
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': 'image/jpeg',
      'Access-Control-Allow-Origin': '*',
    })
    fs.createReadStream(filePath).pipe(res)
  } catch (error) {
    handleError(error, res)
  }
})

export default router
