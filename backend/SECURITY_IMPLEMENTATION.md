# Security Implementation for ArtWhisper Backend

This document outlines all security measures implemented in the ArtWhisper backend to protect against common vulnerabilities and ensure safe operation.

## 1. File Type Validation for Image Uploads

### Implementation
- **MIME Type Validation**: Multer file filter validates that uploaded files have allowed MIME types (JPEG, PNG, GIF, WebP)
- **Magic Bytes Validation**: Additional validation checks file magic bytes (file signatures) to prevent file type spoofing
- **Location**: `backend/src/middleware/uploadHandler.ts`

### Supported Formats
- JPEG (FF D8 FF)
- PNG (89 50 4E 47)
- GIF (47 49 46)
- WebP (RIFF ... WEBP)

### Error Handling
- Returns 400 Bad Request if file type is invalid
- Returns 400 Bad Request if magic bytes don't match declared MIME type

## 2. File Size Limits for Uploads

### Implementation
- **Maximum File Size**: 10MB (configurable via `MAX_FILE_SIZE` environment variable)
- **Request Size Limit**: 50MB total request body limit
- **Multer Configuration**: File size limits enforced at multer middleware level
- **Location**: `backend/src/config/env.ts`, `backend/src/middleware/uploadHandler.ts`

### Configuration
```typescript
MAX_FILE_SIZE: 10485760 // 10MB in bytes
```

### Error Handling
- Returns 413 Payload Too Large if file exceeds limit
- Returns 413 Payload Too Large if request body exceeds limit

## 3. HTTPS Enforcement

### Implementation
- **Production Mode**: Automatic redirect from HTTP to HTTPS in production environment
- **Header Validation**: Checks `x-forwarded-proto` header for HTTPS protocol
- **Location**: `backend/src/index.ts`

### Configuration
```typescript
if (config.NODE_ENV === 'production') {
  // Redirect HTTP to HTTPS
}
```

### HSTS Headers
- Max Age: 1 year (31536000 seconds)
- Include Subdomains: true
- Preload: true

## 4. CORS Configuration

### Implementation
- **Allowed Origins**: Configurable via `CORS_ORIGIN` environment variable
- **Allowed Methods**: GET, POST, OPTIONS
- **Allowed Headers**: Content-Type, Authorization
- **Credentials**: Enabled for authenticated requests
- **Max Age**: 24 hours (86400 seconds)
- **Location**: `backend/src/index.ts`

### Configuration
```typescript
cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
})
```

## 5. Input Validation for All API Endpoints

### Comprehensive Validation
- **Session ID Validation**: UUID v4 format validation
- **Tone Validation**: Enum validation (curator or storyteller)
- **String Length Validation**: Min/max length checks for all string fields
- **Artwork Type Validation**: Enum validation for artwork types
- **Confidence Score Validation**: Range validation (0-1)
- **Location**: `backend/src/utils/validation.ts`

### Validation Functions
- `validateSessionId()`: Validates UUID v4 format
- `validateTone()`: Validates tone type
- `validateStringLength()`: Validates string length constraints
- `validateArtworkType()`: Validates artwork type enum
- `validateConfidenceScore()`: Validates confidence score range
- `validateAudioGenerationRequest()`: Comprehensive request validation

### Error Handling
- Returns 400 Bad Request with detailed error messages
- Lists all validation errors in response

## 6. Session Expiration and Cleanup

### Implementation
- **Session Timeout**: 30 minutes (configurable)
- **Automatic Cleanup**: Runs every 5 minutes
- **In-Memory Storage**: Sessions stored in memory (Redis recommended for production)
- **Location**: `backend/src/services/sessionManager.ts`

### Configuration
```typescript
private sessionTimeout: number = 30 * 60 * 1000 // 30 minutes
private cleanupInterval: NodeJS.Timeout | null = null
```

### Cleanup Process
1. Runs every 5 minutes
2. Identifies sessions older than 30 minutes
3. Deletes expired sessions
4. Logs cleanup operations

### Session Lifecycle
- Created when artwork is recognized
- Updated when audio guide is generated
- Marked as completed when user finishes
- Automatically deleted after timeout

## 7. Additional Security Measures

### Security Headers (Helmet)
- **Content Security Policy**: Restricts resource loading
- **X-Frame-Options**: Prevents clickjacking (deny)
- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-XSS-Protection**: Enables XSS protection

### Input Sanitization
- **Request Body Sanitization**: Removes angle brackets, trims whitespace
- **Query Parameter Sanitization**: Sanitizes all query parameters
- **Parameter Pollution Prevention**: Detects and rejects duplicate parameters
- **Location**: `backend/src/middleware/security.ts`

### Rate Limiting
- **General Limit**: 100 requests per 15 minutes
- **Recognition Limit**: 50 requests per 15 minutes (stricter)
- **Audio Generation Limit**: 50 requests per 15 minutes (stricter)
- **Location**: `backend/src/middleware/rateLimiter.ts`

### Error Message Sanitization
- Removes sensitive information (API keys, credentials)
- Hides internal error details from clients
- Returns generic error messages for security errors
- **Location**: `backend/src/utils/validation.ts`, `backend/src/utils/errors.ts`

## 8. Environment Configuration

### Required Environment Variables
```
GOOGLE_CLOUD_PROJECT_ID
GOOGLE_CLOUD_KEY_FILE
LLM_API_KEY
```

### Optional Environment Variables
```
PORT (default: 3001)
NODE_ENV (default: development)
MAX_FILE_SIZE (default: 10485760)
CORS_ORIGIN (default: http://localhost:3000)
RATE_LIMIT_WINDOW_MS (default: 900000)
RATE_LIMIT_MAX_REQUESTS (default: 100)
```

## 9. Security Best Practices

### File Upload Security
1. Validate file type at multiple levels (MIME type + magic bytes)
2. Enforce strict file size limits
3. Compress images to reduce storage and processing
4. Use in-memory storage to avoid disk vulnerabilities
5. Generate file hashes for deduplication

### API Security
1. Validate all input data
2. Sanitize error messages
3. Implement rate limiting
4. Use HTTPS in production
5. Enforce CORS policies
6. Add security headers

### Session Security
1. Automatic session expiration
2. Regular cleanup of expired sessions
3. Session ID validation
4. Secure session storage

### Error Handling
1. Never expose sensitive information
2. Log errors for debugging
3. Return generic error messages to clients
4. Implement proper HTTP status codes

## 10. Testing Security

### Validation Tests
- Test file type validation with invalid files
- Test file size limits
- Test input validation with invalid data
- Test session expiration
- Test rate limiting

### Integration Tests
- Test HTTPS redirect in production mode
- Test CORS headers
- Test security headers
- Test error message sanitization

## 11. Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure `CORS_ORIGIN` for production domain
- [ ] Enable HTTPS on server
- [ ] Set up Redis for session storage (recommended)
- [ ] Configure rate limiting for production load
- [ ] Set up monitoring and logging
- [ ] Review and update security headers
- [ ] Test all security measures
- [ ] Set up automated security scanning

## 12. Future Enhancements

- Implement Redis for distributed session storage
- Add request signing for API authentication
- Implement API key management
- Add IP whitelisting
- Implement DDoS protection
- Add security audit logging
- Implement automated security scanning
- Add penetration testing
