import { Response } from 'express'
import fs from 'fs'

/**
 * Stream audio file to client with proper headers
 * Supports range requests for seeking
 */
export function streamAudioFile(
  filePath: string,
  res: Response,
  mimeType: string = 'audio/mpeg'
): void {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Audio file not found' })
      return
    }

    const stat = fs.statSync(filePath)
    const fileSize = stat.size

    // Set response headers for streaming
    res.setHeader('Content-Type', mimeType)
    res.setHeader('Content-Length', fileSize)
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Cache-Control', 'public, max-age=3600')

    // Handle range requests for seeking
    const range = res.req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      if (start >= fileSize) {
        res.status(416).send('Requested Range Not Satisfiable')
        return
      }

      const chunksize = end - start + 1
      res.status(206)
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`)
      res.setHeader('Content-Length', chunksize)

      const stream = fs.createReadStream(filePath, { start, end })
      stream.pipe(res)
    } else {
      // Stream entire file
      const stream = fs.createReadStream(filePath)
      stream.pipe(res)
    }
  } catch (error) {
    console.error('Error streaming audio file:', error)
    res.status(500).json({ error: 'Failed to stream audio file' })
  }
}

/**
 * Stream audio file from buffer with proper headers
 */
export function streamAudioBuffer(
  buffer: Buffer,
  res: Response,
  mimeType: string = 'audio/mpeg'
): void {
  try {
    const fileSize = buffer.length

    // Set response headers for streaming
    res.setHeader('Content-Type', mimeType)
    res.setHeader('Content-Length', fileSize)
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Cache-Control', 'public, max-age=3600')

    // Handle range requests for seeking
    const range = res.req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      if (start >= fileSize) {
        res.status(416).send('Requested Range Not Satisfiable')
        return
      }

      const chunksize = end - start + 1
      res.status(206)
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`)
      res.setHeader('Content-Length', chunksize)

      res.send(buffer.slice(start, end + 1))
    } else {
      // Send entire buffer
      res.send(buffer)
    }
  } catch (error) {
    console.error('Error streaming audio buffer:', error)
    res.status(500).json({ error: 'Failed to stream audio' })
  }
}
