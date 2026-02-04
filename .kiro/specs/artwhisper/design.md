# Design Document: ArtWhisper

## Overview

ArtWhisper is a client-server web application that provides personalized audio guides for artwork in galleries and museums. The system architecture consists of a responsive frontend (Next.js/React) that handles user interactions and camera capture, and a backend (Node.js) that orchestrates image recognition, information retrieval, and audio generation. The application prioritizes user experience through minimal UI, dark theming, and seamless transitions between capture, processing, and playback states.

### Key Design Principles

1. **Artwork-Centric**: The artwork image is always the focal point; UI elements are minimized and positioned to avoid distraction
2. **Audio-First**: The primary interaction is listening; visual elements support rather than dominate
3. **Responsive Loading**: Clear feedback during all processing stages to manage user expectations
4. **Single-Handed Operation**: All controls positioned for thumb-accessible interaction on mobile devices
5. **Graceful Degradation**: System handles failures with clear messaging and recovery paths

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js/React)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Home Screen  │→ │ Camera View  │→ │ Loading View │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         ↑                                      ↓             │
│         └──────────────────────────────────────┘             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Audio Guide Screen (Playback + Controls)            │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Completion Screen (Next Steps)                       │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↕ (HTTP/WebSocket)
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Node.js)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Image Upload │→ │ Recognition  │→ │ Info Retrieval
│  │ Handler      │  │ Service      │  │ Service      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         ↓                                      ↓             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Narrative Generation Service                        │   │
│  │ (Context + Tone → Structured Narrative)             │   │
│  └──────────────────────────────────────────────────────┘   │
│         ↓                                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Audio Generation Service (TTS)                       │   │
│  │ (Narrative → Audio File)                             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
         ↕ (External APIs)
┌─────────────────────────────────────────────────────────────┐
│              External Services                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Google Vision│  │ Google Cloud │  │ LLM Service  │      │
│  │ API          │  │ Text-to-Speech
│  │ (Image Rec)  │  │ (Audio Gen)  │  │ (Narrative)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- Next.js 14+ (React framework with SSR/SSG capabilities)
- React 18+ (UI component library)
- TypeScript (type safety)
- Tailwind CSS (styling with dark mode support)
- zustand (lightweight state management)
- react-query (server state management)
- Web Camera API (device camera access)
- Web Audio API (audio playback control)

**Backend:**
- Node.js 18+ (runtime)
- Express.js (HTTP server framework)
- TypeScript (type safety)
- Google Cloud Vision API (image recognition and OCR)
- Google Cloud Text-to-Speech API (audio generation)
- OpenAI API or similar LLM (narrative generation)
- Multer (file upload handling)
- dotenv (environment configuration)

**Infrastructure:**
- Vercel or similar (frontend hosting)
- Cloud Run or similar (backend hosting)
- Cloud Storage (temporary image/audio file storage)
- Redis (optional: session caching)

## Components and Interfaces

### Frontend Components

#### 1. Home Screen Component
- **Purpose**: Entry point; displays service value proposition and primary CTA
- **Props**: `onStartCapture: () => void`
- **State**: None (stateless)
- **Renders**: Logo, tagline, CTA button, supplementary text
- **Interactions**: CTA button navigates to camera screen

#### 2. Camera View Component
- **Purpose**: Capture artwork image with visual guidance
- **Props**: `onCapture: (image: Blob) => void`, `onCancel: () => void`
- **State**: `cameraStream`, `isCapturing`
- **Renders**: Live camera feed, centered framing guide, capture button, instructional text
- **Interactions**: Capture button triggers image capture and transitions to loading screen

#### 3. Loading Screen Component
- **Purpose**: Display processing progress with animated feedback
- **Props**: `stage: 'analyzing' | 'extracting' | 'generating' | 'finalizing'`, `progress: number`
- **State**: None (controlled by parent)
- **Renders**: Blurred artwork preview, animated loading indicator, status message
- **Interactions**: Auto-transitions to audio guide screen on completion

#### 4. Audio Guide Screen Component
- **Purpose**: Core experience; display artwork info and manage audio playback
- **Props**: `artwork: ArtworkData`, `audioUrl: string`, `onNext: () => void`, `onHome: () => void`
- **State**: `isPlaying`, `currentTime`, `duration`, `selectedTone`
- **Renders**: Artwork image, title/artist info, audio player controls, supplementary action buttons
- **Interactions**: Play/pause, seek, tone selection, supplementary section buttons

#### 5. Tone Selection Modal Component
- **Purpose**: Allow user to choose narration style
- **Props**: `onSelect: (tone: 'curator' | 'storyteller') => void`, `onCancel: () => void`
- **State**: `selectedTone`
- **Renders**: Modal overlay, tone option cards with descriptions, confirm button
- **Interactions**: Selection triggers audio regeneration

#### 6. Completion Screen Component
- **Purpose**: Provide closure and next-step options
- **Props**: `onNextArtwork: () => void`, `onHome: () => void`
- **State**: None (stateless)
- **Renders**: Completion message, action buttons
- **Interactions**: Navigation to next artwork or home

### Backend Endpoints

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
      "description": "string"
    },
    "confidence": 0.0-1.0
  }
  ```
- **Error Handling**: Returns 400 if image cannot be processed, 500 for service errors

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
- **Error Handling**: Returns 400 for invalid input, 500 for generation failures

#### GET /api/health
- **Purpose**: Health check for monitoring
- **Response**: `{ "status": "ok" }`

### Data Models

#### ArtworkData
```typescript
interface ArtworkData {
  sessionId: string;
  title: string;
  artist: string;
  year: string;
  type: 'painting' | 'sculpture' | 'installation' | 'photograph' | 'other';
  description: string;
  imageUrl: string;
  confidence: number; // 0-1
  extractedText?: string; // OCR result
}
```

#### AudioGuideData
```typescript
interface AudioGuideData {
  sessionId: string;
  audioUrl: string;
  duration: number; // seconds
  tone: 'curator' | 'storyteller';
  sections: {
    main: { start: number; end: number };
    appreciationPoints: { start: number; end: number };
    artistStory: { start: number; end: number };
  };
  generatedAt: string; // ISO timestamp
}
```

#### SessionData
```typescript
interface SessionData {
  sessionId: string;
  artwork: ArtworkData;
  audioGuide: AudioGuideData;
  userPreferences: {
    preferredTone: 'curator' | 'storyteller';
  };
  createdAt: string;
  completedAt?: string;
}
```

## Error Handling

### Frontend Error Handling

1. **Image Capture Errors**
   - Camera permission denied → Display permission request UI
   - Camera not available → Display fallback message
   - Capture failed → Retry button with error message

2. **Network Errors**
   - Request timeout → Retry with exponential backoff
   - 4xx errors → Display specific error message
   - 5xx errors → Display generic error with retry option

3. **Audio Playback Errors**
   - Audio file not found → Display error and retry option
   - Playback failed → Pause and display error message

### Backend Error Handling

1. **Image Recognition Failures**
   - Low confidence detection → Return error with suggestion to retake photo
   - Unsupported image format → Return 400 with format requirements
   - API quota exceeded → Return 503 with retry-after header

2. **Audio Generation Failures**
   - LLM API error → Retry with fallback narrative template
   - TTS API error → Return 500 with retry option
   - Timeout → Return 504 with user-friendly message

3. **Logging and Monitoring**
   - All errors logged with session ID for debugging
   - Critical errors trigger alerts
   - Error rates monitored for service health

## Testing Strategy

### Frontend Testing

1. **Component Unit Tests**
   - Test each component's rendering with various props
   - Test user interactions (button clicks, form inputs)
   - Test state changes and conditional rendering
   - Use React Testing Library for DOM testing

2. **Integration Tests**
   - Test complete user flows (capture → loading → playback)
   - Test navigation between screens
   - Test error states and recovery paths

3. **E2E Tests** (Optional)
   - Test full workflow with mock API responses
   - Test camera capture and image upload
   - Test audio playback controls

### Backend Testing

1. **Unit Tests**
   - Test individual service functions (recognition, generation, TTS)
   - Test data validation and transformation
   - Test error handling paths

2. **Integration Tests**
   - Test API endpoints with mock external services
   - Test request/response handling
   - Test error responses

3. **API Contract Tests**
   - Verify API responses match documented schemas
   - Test edge cases (empty inputs, large files, etc.)

### Performance Testing

1. **Frontend**
   - Measure component render times
   - Monitor bundle size
   - Test on low-end devices

2. **Backend**
   - Measure API response times
   - Test with concurrent requests
   - Monitor external API latencies

## UI/UX Flow

### Screen Transitions

```
Home Screen
    ↓ (CTA: "Photograph Artwork")
Camera Screen
    ↓ (Capture button)
Loading Screen (3-10 seconds)
    ↓ (Auto-transition on completion)
Audio Guide Screen
    ↓ (Audio completes or user navigates)
Completion Screen
    ↓ (User choice)
    ├→ Camera Screen (Next Artwork)
    └→ Home Screen
```

### Visual Design System

**Color Palette:**
- Primary Background: #1a1a1a (Charcoal Black)
- Secondary Background: #2d2d2d (Dark Gray)
- Accent: #d4af37 (Gold) or #f5f5f0 (Ivory)
- Text: #e8e8e8 (Light Gray)
- Error: #ff6b6b (Red)

**Typography:**
- Headings: 24-32px, bold, light gray
- Body: 14-16px, regular, light gray
- Captions: 12-14px, regular, medium gray

**Spacing:**
- Padding: 16px, 24px, 32px
- Margins: 8px, 16px, 24px
- Gap between elements: 16px

**Interactive Elements:**
- Buttons: 48px minimum height (thumb-friendly)
- Touch targets: 44px minimum
- Hover/active states: Subtle opacity or color shift

## Implementation Considerations

### Performance Optimization

1. **Image Optimization**
   - Compress uploaded images before processing
   - Use WebP format where supported
   - Cache processed images temporarily

2. **Audio Optimization**
   - Stream audio instead of downloading entire file
   - Use appropriate audio codec (MP3 or AAC)
   - Implement progressive loading

3. **Frontend Optimization**
   - Code splitting by route
   - Lazy load components
   - Minimize re-renders with memoization

### Security Considerations

1. **Image Handling**
   - Validate file type and size on frontend and backend
   - Scan uploaded images for malware
   - Delete temporary files after processing

2. **API Security**
   - Implement rate limiting per session
   - Validate all input data
   - Use HTTPS for all communications
   - Implement CORS properly

3. **Data Privacy**
   - Do not store user images permanently
   - Implement session expiration
   - Clear sensitive data from memory

### Accessibility

1. **Keyboard Navigation**
   - All controls accessible via keyboard
   - Logical tab order
   - Visible focus indicators

2. **Screen Reader Support**
   - Semantic HTML structure
   - ARIA labels for interactive elements
   - Audio descriptions for visual content

3. **Visual Accessibility**
   - Sufficient color contrast (WCAG AA minimum)
   - Readable font sizes
   - Support for text scaling
