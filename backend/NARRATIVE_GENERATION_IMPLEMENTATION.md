# Narrative Generation Service Implementation

## Overview

The narrative generation service has been successfully implemented to handle the creation of structured audio guide narratives for artwork. This service integrates with an LLM API (OpenAI or similar) to generate contextual, engaging narratives in two distinct tones.

## Implementation Details

### Core Service: `narrativeGeneration.ts`

#### Key Functions

1. **`generateNarrative(artwork: ArtworkData, tone: ToneType): Promise<NarrativeResponse>`**
   - Main entry point for narrative generation
   - Accepts artwork data and tone preference (curator or storyteller)
   - Returns structured narrative with estimated duration
   - Handles LLM API integration and response parsing

2. **`generateNarrativeBothTones(artwork: ArtworkData)`**
   - Generates narratives for both tones in parallel
   - Useful for caching or comparison purposes
   - Returns curator and storyteller narratives

3. **`validateNarrative(narrative: NarrativeStructure): void`**
   - Validates narrative structure and content
   - Ensures all sections are present and non-empty
   - Checks minimum content length

#### Supporting Functions

- **`estimateDuration(text: string): number`** - Calculates audio duration based on word count (150 words/minute)
- **`adjustNarrativeLength(narrative, targetMin, targetMax)`** - Ensures narrative fits 60-120 second target
- **`trimText(text: string, ratio: number)`** - Trims text while preserving sentence structure
- **`generateCuratorPrompt(artwork)`** - Creates formal, informative prompt
- **`generateStorytellerPrompt(artwork)`** - Creates emotional, conversational prompt
- **`callLLMAPI(prompt: string)`** - Handles LLM API communication
- **`parseNarrativeResponse(response: string)`** - Extracts JSON from LLM response

### Narrative Structure

Each generated narrative contains three sections:

1. **Main Explanation** (40-50 seconds)
   - Core context and significance of the artwork
   - Artistic techniques and historical background
   - Tone-appropriate language (formal for curator, conversational for storyteller)

2. **Appreciation Points** (10-15 seconds)
   - 2-3 key elements to notice
   - Composition, color, symbolism, or technical mastery
   - Designed to deepen viewer understanding

3. **Artist's Story** (10-15 seconds)
   - Biographical information about the artist
   - Artistic context and inspiration
   - Personal connection to the work

### Tone Implementation

#### Curator Tone
- Formal, respectful language
- Sophisticated vocabulary
- Museum-appropriate explanations
- Focus on historical and technical aspects
- Professional tone suitable for educational settings

#### Storyteller Tone
- Conversational, engaging language
- Emotional connection to the artwork
- Vivid, descriptive language
- Focus on human elements and artist's intent
- Relatable and accessible tone

### Duration Management

- **Target Range**: 60-120 seconds
- **Calculation Method**: Word count ÷ 150 words/minute × 60 seconds
- **Adjustment**: Automatically trims content if exceeds target
- **Validation**: Ensures minimum content length (100 characters)

### Error Handling

The service includes comprehensive error handling for:

1. **LLM API Failures**
   - Network errors
   - Invalid API responses
   - Missing or malformed content

2. **Response Parsing Errors**
   - Invalid JSON format
   - Missing required sections
   - Malformed narrative structure

3. **Validation Errors**
   - Empty sections
   - Insufficient content length
   - Invalid narrative structure

### Configuration

The service uses environment variables for LLM configuration:

- `LLM_API_KEY` - API key for LLM service
- `LLM_API_URL` - Base URL for LLM API (default: https://api.openai.com/v1)
- `LLM_MODEL` - Model identifier (default: gpt-3.5-turbo)

### Testing

Comprehensive test suite with 15 tests covering:

- Curator and storyteller tone generation
- Prompt construction with artwork information
- LLM API error handling
- Response parsing and validation
- Duration estimation and adjustment
- Narrative validation
- Edge cases and error conditions

**Test Results**: All 15 tests passing ✓

### Integration Points

The narrative generation service integrates with:

1. **Image Recognition Service** - Receives ArtworkData
2. **Audio Generation Service** - Provides narrative text for TTS
3. **API Endpoints** - Called by POST /api/audio/generate
4. **Frontend** - Receives generated narratives for playback

### Requirements Coverage

This implementation satisfies the following requirements:

- **Requirement 2.1**: Generates narrative with context, background, and appreciation points
- **Requirement 2.2**: Ensures 60-120 second duration
- **Requirement 2.3**: Prepares text for TTS conversion
- **Requirement 3.1**: Provides Curator Tone (formal, informative)
- **Requirement 3.2**: Provides Storyteller Tone (emotional, conversational)
- **Requirement 3.3**: Supports tone selection and regeneration
- **Requirement 3.4**: Maintains tone preference in session
- **Requirement 3.5**: Presents tone options with descriptions

## Files Created

1. **`backend/src/services/narrativeGeneration.ts`** - Main service implementation
2. **`backend/src/services/__tests__/narrativeGeneration.test.ts`** - Comprehensive test suite
3. **`backend/jest.config.js`** - Jest configuration for testing
4. **`backend/tsconfig.test.json`** - TypeScript configuration for tests

## Next Steps

The narrative generation service is ready for integration with:

1. **Audio Generation Service** (Task 7) - Converts narratives to audio
2. **API Endpoints** (Task 8) - Exposes narrative generation via REST API
3. **Frontend Integration** (Task 9) - Connects UI to narrative generation

## Usage Example

```typescript
import { generateNarrative } from './services/narrativeGeneration'

const artwork = {
  sessionId: 'session-123',
  title: 'Starry Night',
  artist: 'Vincent van Gogh',
  year: '1889',
  type: 'painting',
  description: 'A swirling night sky over a village',
  imageUrl: 'https://example.com/image.jpg',
  confidence: 0.95,
}

// Generate curator tone narrative
const curatorResult = await generateNarrative(artwork, 'curator')
console.log(curatorResult.narrative.main)
console.log(`Duration: ${curatorResult.estimatedDuration} seconds`)

// Generate storyteller tone narrative
const storytellerResult = await generateNarrative(artwork, 'storyteller')
console.log(storytellerResult.narrative.main)
```
