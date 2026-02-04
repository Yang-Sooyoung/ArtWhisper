import { Request, Response, NextFunction } from 'express'

/**
 * Sanitize string input to prevent injection attacks
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return ''
  }

  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .trim()
    .substring(0, 1000) // Limit length
}

/**
 * Sanitize object recursively
 */
export function sanitizeObject(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeString(obj)
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item))
  }

  if (obj !== null && typeof obj === 'object') {
    const sanitized: any = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        sanitized[key] = sanitizeObject(obj[key])
      }
    }
    return sanitized
  }

  return obj
}

/**
 * Middleware to sanitize request body
 */
export function sanitizeRequestBody(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body)
  }
  next()
}

/**
 * Middleware to sanitize query parameters
 */
export function sanitizeQueryParams(req: Request, _res: Response, next: NextFunction): void {
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query)
  }
  next()
}

/**
 * Middleware to validate request size
 */
export function validateRequestSize(maxSize: number = 50 * 1024 * 1024) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.headers['content-length'] || '0', 10)

    if (contentLength > maxSize) {
      res.status(413).json({
        error: 'PAYLOAD_TOO_LARGE',
        message: `Request size exceeds maximum allowed size of ${maxSize / 1024 / 1024}MB`,
      })
      return
    }

    next()
  }
}

/**
 * Middleware to prevent parameter pollution
 */
export function preventParameterPollution(req: Request, res: Response, next: NextFunction): void {
  // Check for duplicate query parameters
  const queryString = req.url.split('?')[1] || ''
  const params = queryString.split('&')
  const paramNames = new Set<string>()

  for (const param of params) {
    const [name] = param.split('=')
    if (paramNames.has(name)) {
      res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Duplicate query parameters detected',
      })
      return
    }
    paramNames.add(name)
  }

  next()
}
