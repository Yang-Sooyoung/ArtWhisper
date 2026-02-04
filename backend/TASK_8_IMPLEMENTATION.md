# Task 8: Backend API Endpoints Implementation

## Overview

This document summarizes the implementation of Task 8: Backend API endpoints for the ArtWhisper application. The task involved creating RESTful API endpoints, implementing session management, rate limiting, and comprehensive error handling.

## Implemented Components

### 1. API Endpoints

#### POST /api/artwork/recognize
- **Purpose**: Process uploaded image and extract artwork information
- **Request**: Multipart form data with image file
- **Response**: 
  ```json
  {
    "sessionId": "uuid",
    "artwork": {
      "title": "string",
      "artist": "string",
      "year": "string",
      "type": "string",
      "description": "string",
      "confidence": 0.0-1.0
    },
    "confidence": 0.0-1.0
  }
  ```
- **Error Handling**: 
  - 400: LOW_CONFIDENCE, INVALID_IMAGE
  - 503: SERVICE_UNAVAILABLE (Vision API errors)
- **Rate Limiting**: Applied with stricter limits for resource-intensive operations
- **Session Management**: Creates new session with artwork data

#### POST /api/audio/generate
- **Purpose**: Generate audio guide from artwork data and tone preference
- **Request**:
  ```json
  {
    "sessionId": "uuid",
    "artwork": { /* artwork object */ },
    "tone": "curator" | "storyteller"
  }
  ```
- **Response**:
  ```json
  {
    "audioUrl": "string (signed URL)",
    "duration": number (seconds),
    "sections": {
      "main": { "start": number, "end": number },
      "appreciationPoints": { "start": number, "end": number },
      "artistStory": { "start": number, "end": number }
    }
  }
  ```
- **Error Handling**:
  - 400: INVALID_REQUEST (validation errors)
  - 503: SERVICE_UNAVAILABLE (LLM or TTS API errors)
  - 500: GENERATION_ERROR (narrative parsing failures)
- **Rate Limiting**: Applied with stricter limits for resource-intensive operations
- **Session Management**: Updates session with audio guide data and tone preference

#### GET /api/health
- **Purpose**: Health check for monitoring
- **Response**: 
  ```json
  {
    "status": "ok",
    "timestamp": "ISO timestamp",
    "activeSessions": number
  }
  ```
- **No Rate Limiting**: Excluded from rate limiting for monitoring purposes

### 2. Session Management Service

**File**: `backend/src/services/sessionManager.ts`

Features:
- In-memory session store (production would use Redis)
- Session creation with artwork data
- Session retrieval and updates
- User preference tracking (tone selection)
- Session completion marking
- Automatic session cleanup after 30 minutes of inactivity
- Session count tracking for monitoring

Methods:
- `createSession(artwork)`: Create new session
- `getSession(sessionId)`: Retrieve session
- `updateSessionAudioGuide(sessionId, audioGuide)`: Update with audio data
- `updateUserPreferences(sessionId, tone)`: Update tone preference
- `completeSession(sessionId)`: Mark as completed
- `deleteSession(sessionId)`: Remove session
- `getActiveSessions()`: Get all active sessions
- `getSessionCount()`: Get session count

### 3. Rate Limiting Middleware

**File**: `backend/src/middleware/rateLimiter.ts`

Features:
- In-memory rate limiter (production would use Redis)
- Configurable window and max requests
- Per-client IP tracking
- Automatic cleanup of expired entries
- Three limiter instances:
  - `generalLimiter`: 100 requests per 15 minutes
  - `recognitionLimiter`: 50 requests per 15 minutes (stricter)
  - `audioGenerationLimiter`: 50 requests per 15 minutes (stricter)

Response Headers:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp when limit resets
- `Retry-After`: Seconds to wait before retrying (on 429)

Error Response (429):
```json
{
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "Too many requests. Please try again later.",
  "retryAfter": number
}
```

### 4. Request Validation Utilities

**File**: `backend/src/utils/validation.ts`

Functions:
- `validateSessionId(sessionId)`: Validate UUID v4 format
- `validateTone(tone)`: Validate tone type (curator/storyteller)
- `validateAudioGenerationRequest(body)`: Comprehensive request validation
- `sanitizeErrorMessage(error)`: Remove sensitive information from errors
- `formatErrorResponse(code, message, statusCode)`: Format error responses

### 5. Audio Routes

**File**: `backend/src/routes/audio.ts`

- POST /api/audio/generate endpoint implementation
- Request validation
- Narrative generation with selected tone
- Audio guide generation
- Session updates
- Comprehensive error handling with specific error codes

### 6. Updated Artwork Routes

**File**: `backend/src/routes/artwork.ts`

- Added rate limiting middleware
- Session creation on successful recognition
- Improved error handling

### 7. Enhanced Main Application

**File**: `backend/src/index.ts`

Improvements:
- Added audio routes
- Applied general rate limiting to all routes
- Enhanced error handling for multer errors
- Improved health check endpoint with session count
- Graceful shutdown handling
- SIGTERM and SIGINT signal handlers
- Better error response formatting

## Error Handling Strategy

### Frontend-Facing Errors

1. **Validation Errors (400)**
   - INVALID_REQUEST: Malformed request body
   - INVALID_IMAGE: Invalid image format or size
   - LOW_CONFIDENCE: Artwork not confidently identified

2. **Rate Limiting (429)**
   - RATE_LIMIT_EXCEEDED: Too many requests
   - Includes Retry-After header

3. **Service Errors (503)**
   - SERVICE_UNAVAILABLE: External API failures
   - Includes retry guidance

4. **Server Errors (500)**
   - INTERNAL_SERVER_ERROR: Unexpected errors
   - Generic message to avoid exposing internals

### Error Message Sanitization

- Removes API key references
- Removes credential information
- Handles connection errors gracefully
- Preserves user-friendly messages

## Testing

### Unit Tests Created

1. **Session Manager Tests** (`sessionManager.test.ts`)
   - 11 tests covering all session operations
   - All tests passing ✓

2. **Validation Utilities Tests** (`validation.test.ts`)
   - 22 tests covering all validation functions
   - All tests passing ✓

### Test Coverage

- Session creation and retrieval
- Session updates and preferences
- Session cleanup and deletion
- UUID validation
- Tone validation
- Request body validation
- Error message sanitization
- Error response formatting

## Requirements Mapping

### Requirement 1.1-1.5: Artwork Recognition
- ✓ POST /api/artwork/recognize endpoint
- ✓ Image validation and error handling
- ✓ Session creation on successful recognition
- ✓ Rate limiting for resource protection

### Requirement 2.1-2.5: Audio Guide Generation
- ✓ POST /api/audio/generate endpoint
- ✓ Narrative generation with tone selection
- ✓ Audio generation from narrative
- ✓ Error handling and retry guidance
- ✓ Session updates with audio data

### Requirement 3.1-3.5: Tone Selection
- ✓ Tone validation in request
- ✓ Tone preference storage in session
- ✓ Audio regeneration support
- ✓ Session preference updates

### Requirement 9.1-9.5: Error Handling
- ✓ Specific error messages for different failure types
- ✓ Error codes for client-side handling
- ✓ Retry guidance with Retry-After headers
- ✓ Sanitized error messages

### Requirement 10.1-10.5: Performance
- ✓ Rate limiting to prevent abuse
- ✓ Session management for tracking
- ✓ Efficient error handling
- ✓ Health check endpoint for monitoring

## Configuration

Environment variables used:
- `RATE_LIMIT_WINDOW_MS`: Rate limit window (default: 900000ms = 15 minutes)
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window (default: 100)
- `UPLOAD_DIR`: Directory for temporary files (default: ./uploads)
- `CORS_ORIGIN`: CORS origin (default: http://localhost:3000)

## Build Status

✓ TypeScript compilation successful
✓ All tests passing
✓ No linting errors
✓ Ready for integration testing

## Next Steps

1. Integration testing with frontend
2. Load testing for rate limiting
3. Production deployment with Redis for session/rate limit storage
4. Monitoring and alerting setup
5. API documentation generation
