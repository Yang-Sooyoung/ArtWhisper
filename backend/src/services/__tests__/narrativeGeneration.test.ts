import { generateNarrative, validateNarrative } from '../narrativeGeneration'
import { ArtworkData } from '../../types/index'
import axios from 'axios'

// Mock axios
jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

describe('Narrative Generation Service', () => {
  const mockArtwork: ArtworkData = {
    sessionId: 'test-session-123',
    title: 'Starry Night',
    artist: 'Vincent van Gogh',
    year: '1889',
    type: 'painting',
    description: 'A swirling night sky over a village',
    imageUrl: 'https://example.com/image.jpg',
    confidence: 0.95,
    extractedText: 'Starry Night by Vincent van Gogh, 1889',
  }

  const mockNarrativeResponse = {
    data: {
      choices: [
        {
          message: {
            content: JSON.stringify({
              main: 'This is a beautiful painting created in 1889. The artist used swirling brushstrokes to create a dynamic composition.',
              appreciationPoints: 'Notice the bright stars and the crescent moon. The village below is peaceful and quiet.',
              artistStory: 'Van Gogh painted this during his time in Saint-Rémy-de-Provence, a period of great creativity despite personal struggles.',
            }),
          },
        },
      ],
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('generateNarrative', () => {
    it('should generate curator tone narrative successfully', async () => {
      mockedAxios.post.mockResolvedValueOnce(mockNarrativeResponse)

      const result = await generateNarrative(mockArtwork, 'curator')

      expect(result.narrative.main).toBeDefined()
      expect(result.narrative.appreciationPoints).toBeDefined()
      expect(result.narrative.artistStory).toBeDefined()
      expect(result.estimatedDuration).toBeGreaterThan(0)
      expect(mockedAxios.post).toHaveBeenCalledTimes(1)
    })

    it('should generate storyteller tone narrative successfully', async () => {
      mockedAxios.post.mockResolvedValueOnce(mockNarrativeResponse)

      const result = await generateNarrative(mockArtwork, 'storyteller')

      expect(result.narrative.main).toBeDefined()
      expect(result.narrative.appreciationPoints).toBeDefined()
      expect(result.narrative.artistStory).toBeDefined()
      expect(result.estimatedDuration).toBeGreaterThan(0)
      expect(mockedAxios.post).toHaveBeenCalledTimes(1)
    })

    it('should include artwork information in the prompt', async () => {
      mockedAxios.post.mockResolvedValueOnce(mockNarrativeResponse)

      await generateNarrative(mockArtwork, 'curator')

      const callArgs = mockedAxios.post.mock.calls[0]
      const requestData = callArgs[1] as any
      const prompt = requestData.messages[1].content

      expect(prompt).toContain(mockArtwork.title)
      expect(prompt).toContain(mockArtwork.artist)
      expect(prompt).toContain(mockArtwork.year)
    })

    it('should throw error when LLM API fails', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('API Error'))

      await expect(generateNarrative(mockArtwork, 'curator')).rejects.toThrow('LLM API error')
    })

    it('should throw error when response has no content', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          choices: [{ message: { content: null } }],
        },
      })

      await expect(generateNarrative(mockArtwork, 'curator')).rejects.toThrow()
    })

    it('should throw error when response is not valid JSON', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          choices: [
            {
              message: {
                content: 'This is not JSON',
              },
            },
          ],
        },
      })

      await expect(generateNarrative(mockArtwork, 'curator')).rejects.toThrow('Failed to parse narrative response')
    })

    it('should throw error when narrative sections are missing', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  main: 'Only main section',
                }),
              },
            },
          ],
        },
      })

      await expect(generateNarrative(mockArtwork, 'curator')).rejects.toThrow('Missing required narrative sections')
    })

    it('should estimate duration based on word count', async () => {
      mockedAxios.post.mockResolvedValueOnce(mockNarrativeResponse)

      const result = await generateNarrative(mockArtwork, 'curator')

      // Rough estimate: ~150 words per minute
      // The mock response has roughly 50 words, so ~20 seconds
      expect(result.estimatedDuration).toBeGreaterThan(10)
      expect(result.estimatedDuration).toBeLessThan(60)
    })

    it('should trim narrative if too long', async () => {
      const longResponse = {
        data: {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  main: 'This is a very long main section. '.repeat(50),
                  appreciationPoints: 'This is a very long appreciation section. '.repeat(50),
                  artistStory: 'This is a very long artist story section. '.repeat(50),
                }),
              },
            },
          ],
        },
      }

      mockedAxios.post.mockResolvedValueOnce(longResponse)

      const result = await generateNarrative(mockArtwork, 'curator')

      // Duration should be adjusted to fit within reasonable bounds (allowing small margin)
      expect(result.estimatedDuration).toBeLessThanOrEqual(130)
    })
  })

  describe('validateNarrative', () => {
    const validNarrative = {
      main: 'This is a main narrative section with sufficient content.',
      appreciationPoints: 'These are appreciation points about the artwork.',
      artistStory: 'This is the story of the artist and their work.',
    }

    it('should not throw for valid narrative', () => {
      expect(() => validateNarrative(validNarrative)).not.toThrow()
    })

    it('should throw error for empty main section', () => {
      const invalidNarrative = {
        ...validNarrative,
        main: '',
      }

      expect(() => validateNarrative(invalidNarrative)).toThrow('Main narrative section is empty')
    })

    it('should throw error for empty appreciation points', () => {
      const invalidNarrative = {
        ...validNarrative,
        appreciationPoints: '',
      }

      expect(() => validateNarrative(invalidNarrative)).toThrow('Appreciation points section is empty')
    })

    it('should throw error for empty artist story', () => {
      const invalidNarrative = {
        ...validNarrative,
        artistStory: '',
      }

      expect(() => validateNarrative(invalidNarrative)).toThrow('Artist story section is empty')
    })

    it('should throw error for narrative that is too short', () => {
      const shortNarrative = {
        main: 'Short',
        appreciationPoints: 'Text',
        artistStory: 'Here',
      }

      expect(() => validateNarrative(shortNarrative)).toThrow('Narrative is too short')
    })

    it('should handle whitespace-only sections', () => {
      const invalidNarrative = {
        main: '   ',
        appreciationPoints: 'Valid content here',
        artistStory: 'Valid content here',
      }

      expect(() => validateNarrative(invalidNarrative)).toThrow('Main narrative section is empty')
    })
  })
})
