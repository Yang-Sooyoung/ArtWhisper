import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config, validateConfig } from './config/env'
import artworkRoutes from './routes/artwork'
import audioRoutes from './routes/audio'
import { sessionManager } from './services/sessionManager'
import { generalLimiter, createRateLimitMiddleware } from './middleware/rateLimiter'
import { sanitizeRequestBody, sanitizeQueryParams, validateRequestSize, preventParameterPollution } from './middleware/security'

const app: Express = express()

// Validate configuration
validateConfig()

// Security middleware - HTTPS enforcement
if (config.NODE_ENV === 'production') {
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`)
    } else {
      next()
    }
  })
}

// Security headers with Helmet
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      mediaSrc: ["'self'"],
      connectSrc: ["'self'", config.CORS_ORIGIN],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  frameguard: {
    action: 'deny',
  },
  noSniff: true,
  xssFilter: true,
}))

// Middleware
app.use(cors({
  origin: '*',
  credentials: false,
  methods: ['GET', 'POST', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Range'],
  maxAge: 86400, // 24 hours
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// Apply security middleware
app.use(validateRequestSize(50 * 1024 * 1024)) // 50MB limit
app.use(preventParameterPollution)
app.use(sanitizeQueryParams)
app.use(sanitizeRequestBody)

// Apply general rate limiting to all routes
app.use(createRateLimitMiddleware(generalLimiter))

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  const activeSessions = sessionManager.getSessionCount()
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    activeSessions,
  })
})

// Routes
app.use('/api/artwork', artworkRoutes)
app.use('/api/audio', audioRoutes)

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err)

  // Handle multer errors
  if (err.name === 'MulterError') {
    const multerErr = err as any
    if (multerErr.code === 'FILE_TOO_LARGE') {
      res.status(413).json({
        error: 'PAYLOAD_TOO_LARGE',
        message: 'File size exceeds maximum allowed size',
      })
      return
    }
    if (multerErr.code === 'LIMIT_FILE_COUNT') {
      res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Only one file is allowed',
      })
      return
    }
  }

  // Handle validation errors
  if (err.message.includes('INVALID_FILE_TYPE')) {
    res.status(400).json({
      error: 'INVALID_FILE_TYPE',
      message: 'Only JPEG, PNG, GIF, and WebP images are allowed',
    })
    return
  }

  // Default error response
  res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred. Please try again later.',
  })
})

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: 'The requested endpoint does not exist',
  })
})

const PORT = config.PORT

const server = app.listen(PORT, () => {
  console.log(`ArtWhisper backend running on port ${PORT}`)
  console.log(`Environment: ${config.NODE_ENV}`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...')
  server.close(() => {
    console.log('Server closed')
    sessionManager.destroy()
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...')
  server.close(() => {
    console.log('Server closed')
    sessionManager.destroy()
    process.exit(0)
  })
})
