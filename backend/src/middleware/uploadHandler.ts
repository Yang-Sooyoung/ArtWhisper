import multer, { StorageEngine, Multer } from 'multer'
import { Request, Response, NextFunction } from 'express'
import { config } from '../config/env'
import sharp from 'sharp'
import crypto from 'crypto'

// Extend Express Multer File type to include hash
declare global {
  namespace Express {
    namespace Multer {
      interface File {
        hash?: string
      }
    }
  }
}

// Configure multer storage
const storage: StorageEngine = multer.memoryStorage()

// File filter for images
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('INVALID_FILE_TYPE: Only JPEG, PNG, GIF, and WebP images are allowed'))
  }
}

// Create multer instance
const upload: Multer = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
  },
})

/**
 * Validate image buffer magic bytes to prevent file type spoofing
 */
export function validateImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 4) {
    return false
  }

  // Check for common image file signatures
  const magicBytes = buffer.slice(0, 4)

  // JPEG: FF D8 FF
  if (magicBytes[0] === 0xff && magicBytes[1] === 0xd8 && magicBytes[2] === 0xff) {
    return true
  }

  // PNG: 89 50 4E 47
  if (magicBytes[0] === 0x89 && magicBytes[1] === 0x50 && magicBytes[2] === 0x4e && magicBytes[3] === 0x47) {
    return true
  }

  // GIF: 47 49 46
  if (magicBytes[0] === 0x47 && magicBytes[1] === 0x49 && magicBytes[2] === 0x46) {
    return true
  }

  // WebP: RIFF ... WEBP
  if (magicBytes[0] === 0x52 && magicBytes[1] === 0x49 && magicBytes[2] === 0x46 && magicBytes[3] === 0x46) {
    // Check for WEBP signature at offset 8
    if (buffer.length >= 12) {
      const webpSignature = buffer.slice(8, 12)
      if (webpSignature[0] === 0x57 && webpSignature[1] === 0x45 && webpSignature[2] === 0x42 && webpSignature[3] === 0x50) {
        return true
      }
    }
  }

  return false
}

/**
 * Compress image buffer using sharp
 */
export async function compressImage(
  buffer: Buffer,
  options: { quality?: number; maxWidth?: number; maxHeight?: number } = {}
): Promise<Buffer> {
  const { quality = 80, maxWidth = 1920, maxHeight = 1920 } = options

  try {
    let pipeline = sharp(buffer)

    // Resize if needed
    pipeline = pipeline.resize(maxWidth, maxHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    })

    // Compress based on format
    const metadata = await sharp(buffer).metadata()

    if (metadata.format === 'jpeg') {
      pipeline = pipeline.jpeg({ quality, progressive: true })
    } else if (metadata.format === 'png') {
      pipeline = pipeline.png({ compressionLevel: 9 })
    } else if (metadata.format === 'webp') {
      pipeline = pipeline.webp({ quality })
    } else {
      // Convert to JPEG for other formats
      pipeline = pipeline.jpeg({ quality, progressive: true })
    }

    return await pipeline.toBuffer()
  } catch (error) {
    throw new Error(`Image compression failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Middleware to handle image upload and compression
 */
export const uploadImageMiddleware = upload.single('image')

/**
 * Middleware to validate uploaded image
 */
export async function validateUploadedImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided' })
      return
    }

    // Validate magic bytes to prevent file type spoofing
    if (!validateImageMagicBytes(req.file.buffer)) {
      res.status(400).json({
        error: 'INVALID_FILE_TYPE',
        message: 'File does not appear to be a valid image. Only JPEG, PNG, GIF, and WebP are allowed.',
      })
      return
    }

    // Validate file size
    if (req.file.size > config.MAX_FILE_SIZE) {
      res.status(413).json({
        error: 'FILE_TOO_LARGE',
        message: `File size exceeds maximum allowed size of ${config.MAX_FILE_SIZE / 1024 / 1024}MB`,
      })
      return
    }

    // Add file hash for deduplication
    req.file.hash = crypto.createHash('sha256').update(req.file.buffer).digest('hex')

    next()
  } catch (error) {
    res.status(400).json({
      error: 'Image validation failed',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}

/**
 * Middleware to compress uploaded image
 */
export async function compressUploadedImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided' })
      return
    }

    // Compress the image
    const compressedBuffer = await compressImage(req.file.buffer, {
      quality: 85,
      maxWidth: 2048,
      maxHeight: 2048,
    })

    // Replace buffer with compressed version
    req.file.buffer = compressedBuffer
    req.file.size = compressedBuffer.length

    next()
  } catch (error) {
    res.status(400).json({
      error: 'Image processing failed',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}
