# Implementation Plan: ArtWhisper

## Overview

This implementation plan converts the ArtWhisper design into a series of incremental coding tasks. Each task builds on previous tasks, with no orphaned code. The plan focuses exclusively on code implementation, testing, and integration activities.

---

## Implementation Tasks

- [x] 1. Set up project structure and core infrastructure
  - Initialize Next.js project with TypeScript and Tailwind CSS configuration
  - Set up Node.js backend with Express and TypeScript
  - Create directory structure for frontend components, pages, hooks, and utilities
  - Create directory structure for backend services, routes, middleware, and types
  - Configure environment variables for API keys (Google Vision, Google TTS, LLM)
  - Set up build and development scripts for both frontend and backend
  - _Requirements: 1.1, 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 2. Implement frontend state management and core hooks
  - Create Zustand store for session state (artwork data, audio guide data, user preferences)
  - Create custom hook for camera access and image capture
  - Create custom hook for audio playback control (play, pause, seek, duration tracking)
  - Create custom hook for API communication with error handling and retry logic
  - _Requirements: 1.1, 2.1, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4_

- [x] 3. Implement frontend UI components and screens
  - Create Home Screen component with CTA button and service description
  - Create Camera View component with live camera feed and framing guide
  - Create Loading Screen component with animated indicators and status messages
  - Create Audio Guide Screen component with artwork display and playback controls
  - Create Tone Selection Modal component with option descriptions
  - Create Completion Screen component with navigation options
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 4. Implement frontend routing and navigation
  - Set up Next.js pages for home, camera, loading, audio guide, and completion screens
  - Implement navigation logic between screens based on user actions
  - Create route guards to prevent invalid state transitions
  - Implement browser history management for back button functionality
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 5. Implement backend image recognition service
  - Create service to integrate with Google Cloud Vision API
  - Implement image upload handler with file validation and compression
  - Implement artwork type detection (painting, sculpture, installation, etc.)
  - Implement OCR text extraction for title, artist name, and date
  - Implement confidence scoring for recognition results
  - Create error handling for low-confidence detections and API failures
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 6. Implement backend narrative generation service
  - Create service to integrate with LLM API (OpenAI or similar)
  - Implement prompt engineering for artwork context and historical background
  - Implement narrative generation for Curator Tone (formal, informative)
  - Implement narrative generation for Storyteller Tone (emotional, conversational)
  - Implement narrative structure with main explanation, appreciation points, and artist story sections
  - Implement duration calculation to ensure 60-120 second audio length
  - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 7. Implement backend audio generation service
  - Create service to integrate with Google Cloud Text-to-Speech API
  - Implement audio generation from narrative text
  - Implement audio file storage and URL generation
  - Implement section-based audio generation (main, appreciation points, artist story)
  - Implement error handling and retry logic for TTS failures
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 8. Implement backend API endpoints
  - Create POST /api/artwork/recognize endpoint for image processing
  - Create POST /api/audio/generate endpoint for audio guide generation
  - Create GET /api/health endpoint for monitoring
  - Implement request validation and error response formatting
  - Implement session management and tracking
  - Implement rate limiting and request throttling
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 9. Implement frontend-backend integration
  - Connect Camera View to POST /api/artwork/recognize endpoint
  - Implement image upload with progress tracking
  - Connect Loading Screen to display processing stages
  - Connect Audio Guide Screen to POST /api/audio/generate endpoint
  - Implement tone selection triggering audio regeneration
  - Implement error handling and user feedback for API failures
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 10. Implement audio playback functionality
  - Create audio player component with play/pause controls
  - Implement progress bar with seek functionality
  - Implement duration display and current time tracking
  - Implement supplementary section buttons (Appreciation Points, Artist Story)
  - Implement section-based playback (jump to specific section)
  - Implement audio completion detection and transition to completion screen
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 11. Implement tone selection and regeneration
  - Create tone selection modal with option descriptions
  - Implement tone preference storage in session state
  - Implement audio regeneration when tone is changed
  - Implement loading state during regeneration
  - Implement seamless transition back to audio guide screen after regeneration
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 12. Implement dark theme and visual design system
  - Apply Tailwind CSS dark mode configuration
  - Implement color palette (charcoal black, warm gray, gold/ivory accents)
  - Implement typography system (headings, body, captions)
  - Implement spacing and layout system
  - Ensure all components follow design system guidelines
  - Implement responsive design for mobile and tablet devices
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 13. Implement error handling and user feedback
  - Create error boundary component for frontend error catching
  - Implement specific error messages for image recognition failures
  - Implement specific error messages for audio generation failures
  - Implement specific error messages for network connectivity issues
  - Implement retry buttons and recovery paths for all error states
  - Implement loading indicators and progress messaging
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 14. Implement performance optimization
  - Implement image compression before upload
  - Implement audio streaming instead of full download
  - Implement frontend code splitting by route
  - Implement lazy loading for components
  - Implement memoization to prevent unnecessary re-renders
  - Implement caching for processed images and audio files
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 15. Implement security measures
  - Implement file type validation for image uploads
  - Implement file size limits for uploads
  - Implement HTTPS enforcement
  - Implement CORS configuration
  - Implement input validation for all API endpoints
  - Implement session expiration and cleanup
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 16. Implement accessibility features
  - Implement semantic HTML structure
  - Implement ARIA labels for interactive elements
  - Implement keyboard navigation for all controls
  - Implement focus indicators for keyboard users
  - Implement sufficient color contrast (WCAG AA)
  - Implement screen reader support for audio player
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ]* 17. Write frontend component unit tests
  - Write tests for Home Screen component rendering and interactions
  - Write tests for Camera View component camera access and capture
  - Write tests for Loading Screen component state transitions
  - Write tests for Audio Guide Screen component playback controls
  - Write tests for Tone Selection Modal component selection logic
  - Write tests for Completion Screen component navigation
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ]* 18. Write backend service unit tests
  - Write tests for image recognition service with mock Google Vision API
  - Write tests for narrative generation service with mock LLM API
  - Write tests for audio generation service with mock Google TTS API
  - Write tests for error handling in all services
  - Write tests for data validation and transformation
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ]* 19. Write API integration tests
  - Write tests for POST /api/artwork/recognize endpoint
  - Write tests for POST /api/audio/generate endpoint
  - Write tests for GET /api/health endpoint
  - Write tests for error responses and edge cases
  - Write tests for request validation
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ]* 20. Write end-to-end workflow tests
  - Write tests for complete user flow (capture → loading → playback → completion)
  - Write tests for tone selection and regeneration flow
  - Write tests for error recovery flows
  - Write tests for navigation between screens
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 9.1, 9.2, 9.3, 9.4, 9.5_

---

## Task Execution Notes

- Tasks 1-4 establish the frontend foundation
- Tasks 5-8 establish the backend foundation
- Task 9 integrates frontend and backend
- Tasks 10-16 implement core features and polish
- Tasks 17-20 implement testing (optional for MVP)

Each task builds incrementally on previous tasks with no orphaned code. All code is integrated into the working application by the end of each task.
