# Image Recognition Service Implementation

## Overview

This document describes the implementation of the backend image recognition service for ArtWhisper, which handles artwork identification, OCR text extraction, and confidence scoring.

## Components

### 1. Image Recognition Service (`src/services/imageRecognition.ts`)

The core service that integrates with Google Cloud Vision API to analyze artwork images.

#### Key Functions

- **`recognizeArtwork(imageBuffer: Buffer): Promise<ArtworkData>`**
  - Main function that processes an image and returns artwork information
  - Validates image buffer before processing
  - Calls Vision API for analysis
  - Extracts artwork type, title, artist, and year
  - Returns structured ArtworkData with confidence score
  - Throws error if confidence is below 0.3 threshold

- **`analyzeImage(imageBuffer: Buffer): Promise<VisionResponse>`**
  - Calls Google Cloud Vision API with three features:
    - LABEL_DETECTION: Identifies objects and concepts in the image
    - TEXT_DETECTION: Extracts text via OCR
    - OBJECT_LOCALIZATION: Detects and localizes objects
  - Returns labels, extracted text, and confidence score

- **`detectArtworkType(labels: Array): ArtworkType`**
  - Analyzes Vision API labels to determine artwork type
  - Supports: painting, sculpture, installation, photograph, other
  - Uses keyword matching against label descriptions

- **`extractArtworkInfo(ocrText: string): Object`**
  - Parses OCR text to extract title, artist, and year
  - Title: First non-empty line
  - Artist: Line containing "by" or "artist:"
  - Year: First 4-digit number matching year pattern (1000-2999)

- **`validateImageBuffer(buffer: Buffer, maxSize?: number): void`**
  - Validates image buffer before processing
  - Checks for empty buffer
  - Checks file size against limit (default 10MB)
  - Validates image format using magic numbers:
    - JPEG: 0xFF 0xD8 0xFF
    - PNG: 0x89 0x50 0x4E 0x47
    - GIF: 0x47 0x49 0x46
    - WebP: 0x52 0x49 0x46 0x46

### 2. Upload Handler Middleware (`src/middleware/uploadHandler.ts`)

Handles file upload, validation, and compression.

#### Key Functions

- **`uploadImageMiddleware`**
  - Multer middleware for single file upload
  - Stores file in memory
  - Validates MIME type (JPEG, PNG, GIF, WebP)
  - Enforces file size limit

- **`compressImage(buffer: Buffer, options?: Object): Promise<Buffer>`**
  - Compresses image using Sharp library
  - Resizes to max 1920x1920 (maintains aspect ratio)
  - Applies format-specific compression:
    - JPEG: 80% quality, progressive
    - PNG: Compression level 9
    - WebP: 80% quality
  - Converts other formats to JPEG
  - Returns compressed buffer

- **`compressUploadedImage(req, res, next)`**
  - Express middleware that compresses uploaded image
  - Replaces original buffer with compressed version
  - Handles compression errors gracefully

### 3. Artwork Routes (`src/routes/artwork.ts`)

Express routes for artwork recognition API.

#### Endpoints

- **`POST /api/artwork/recognize`**
  - Accepts multipart form data with image file
  - Validates image buffer
  - Calls recognition service
  - Returns structured response with artwork data and confidence
  - Error handling:
    - 400: Invalid image or low confidence
    - 503: Vision API unavailable
    - 500: Internal server error

### 4. Error Handling (`src/utils/errors.ts`)

Centralized error handling utilities.

#### Error Codes

- `INVALID_IMAGE`: Image format or size validation failed
- `LOW_CONFIDENCE`: Artwork confidence below threshold
- `INVALID_FILE_TYPE`: Unsupported file format
- `FILE_TOO_LARGE`: File exceeds size limit
- `VISION_API_ERROR`: Google Vision API error
- `COMPRESSION_ERROR`: Image compression failed
- `INTERNAL_ERROR`: Unexpected server error

## Configuration

### Environment Variables

```
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_KEY_FILE=path/to/service-account-key.json
MAX_FILE_SIZE=10485760  # 10MB in bytes
UPLOAD_DIR=./uploads
```

### Google Cloud Setup

1. Create a Google Cloud project
2. Enable Vision API
3. Create a service account with Vision API permissions
4. Download service account key JSON file
5. Set `GOOGLE_CLOUD_KEY_FILE` to path of key file

## API Response Format

### Success Response (200)

```json
{
  "sessionId": "uuid-string",
  "artwork": {
    "sessionId": "uuid-string",
    "title": "Artwork Title",
    "artist": "Artist Name",
    "year": "2023",
    "type": "painting",
    "description": "label1, label2, label3",
    "imageUrl": "",
    "confidence": 0.85,
    "extractedText": "Full OCR text..."
  },
  "confidence": 0.85
}
```

### Error Response (400)

```json
{
  "error": "LOW_CONFIDENCE",
  "message": "Could not confidently identify the artwork. Please ensure the entire artwork is visible and well-lit."
}
```

## Error Handling Strategy

### Image Validation Errors
- Empty buffer → 400 Bad Request
- Invalid format → 400 Bad Request
- File too large → 413 Payload Too Large

### Recognition Errors
- Low confidence (< 0.3) → 400 Bad Request with specific message
- Vision API unavailable → 503 Service Unavailable
- Other errors → 500 Internal Server Error

### User-Friendly Messages
- Specific error messages guide users to retake photos
- Suggestions for better image quality
- Clear indication of what went wrong

## Performance Considerations

### Image Compression
- Reduces upload time and API processing time
- Maintains quality for recognition accuracy
- Typical compression: 10MB → 2-3MB

### Vision API Optimization
- Batch processing not used (single image per request)
- Three features requested per image (labels, text, objects)
- Confidence threshold prevents low-quality results

### Caching Opportunities
- Session IDs enable result caching
- Processed images could be cached temporarily
- Recognition results could be cached by image hash

## Testing

### Unit Tests (`src/services/__tests__/imageRecognition.test.ts`)

Tests for image validation:
- Empty buffer validation
- File size validation
- Image format validation (JPEG, PNG, GIF, WebP)

Note: Full integration tests with Vision API require mocking or test credentials.

### Manual Testing

1. Prepare test image (JPEG, PNG, GIF, or WebP)
2. Send POST request to `/api/artwork/recognize` with image
3. Verify response contains artwork data and confidence score
4. Test error cases (invalid format, oversized file, low confidence)

## Future Enhancements

1. **Batch Processing**: Support multiple images in single request
2. **Caching**: Cache recognition results by image hash
3. **Confidence Tuning**: Adjust threshold based on artwork type
4. **Fallback Recognition**: Use alternative APIs if primary fails
5. **Image Enhancement**: Pre-process images for better recognition
6. **Metadata Extraction**: Extract additional metadata from images
7. **Rate Limiting**: Implement per-session rate limiting
8. **Monitoring**: Add metrics for API performance and error rates

## Dependencies

- `@google-cloud/vision`: Google Cloud Vision API client
- `multer`: File upload handling
- `sharp`: Image compression and processing
- `uuid`: Session ID generation
- `express`: HTTP server framework
- `dotenv`: Environment configuration

## Security Considerations

1. **File Validation**: Validates file type and size before processing
2. **Magic Number Checking**: Verifies actual file format, not just extension
3. **Temporary Storage**: Files stored in memory, not persisted
4. **API Key Protection**: Credentials stored in environment variables
5. **Error Messages**: Generic messages for production, detailed for development
6. **Input Sanitization**: All inputs validated before processing

