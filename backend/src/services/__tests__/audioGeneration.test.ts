// Set up environment variable before importing the service
process.env.GOOGLE_CLOUD_KEY_FILE = '/mock/path/to/key.json'

import {
  generateAudioGuide,
  generateSectionAudio,
  cleanupAudioFiles,
  validateAudioFile,
} from '../audioGeneration'
import { NarrativeStructure } from '../narrativeGeneration'

// Mock Google Cloud TTS client and fs
jest.mock('@google-cloud/text-to-speech')
jest.mock('fs')
jest.mock('uuid', () => ({
  v4: () => 'mock-uuid-1234',
}))

// Import mocked modules
import * as textToSpeech from '@google-cloud/text-to-speech'
import * as fs from 'fs'

const mockedTextToSpeech = textToSpeech as jest.Mocked<typeof textToSpeech>
const mockedFs = fs as jest.Mocked<typeof fs>

describe('Audio Generation Service', () => {
  const mockNarrative: NarrativeStructure = {
    main: 'This is the main explanation of the artwork.',
    appreciationPoints: 'Notice the colors and composition.',
    artistStory: 'The artist created this during a period of great creativity.',
  }

  const mockSessionId = 'test-session-123'
  const mockAudioBuffer = Buffer.from('mock audio content')

  beforeEach(() => {
    jest.clearAllMocks()

    // Setup default mocks
    mockedFs.existsSync.mockReturnValue(false)
    mockedFs.mkdirSync.mockReturnValue(undefined as any)
    mockedFs.writeFileSync.mockReturnValue(undefined)
    mockedFs.unlinkSync.mockReturnValue(undefined)
    mockedFs.statSync.mockReturnValue({
      isFile: () => true,
    } as any)
  })

  describe('generateAudioGuide', () => {
    it('should generate audio guide successfully', async () => {
      // Mock TTS client with larger audio buffer (simulating real MP3 data)
      // 128 kbps MP3 = 16 KB/s, so 16KB = 1 second of audio
      const largeAudioBuffer = Buffer.alloc(16000) // ~1 second of audio
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(largeAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      const result = await generateAudioGuide(mockNarrative, mockSessionId)

      expect(result.audioUrl).toBeDefined()
      expect(result.duration).toBeGreaterThan(0)
      expect(result.sections).toBeDefined()
      expect(result.sections.main).toBeDefined()
      expect(result.sections.appreciationPoints).toBeDefined()
      expect(result.sections.artistStory).toBeDefined()
      expect(result.filePath).toBeDefined()
    })

    it('should create upload directory if it does not exist', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(false)

      await generateAudioGuide(mockNarrative, mockSessionId)

      expect(mockedFs.mkdirSync).toHaveBeenCalled()
    })

    it('should generate audio for all three sections', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await generateAudioGuide(mockNarrative, mockSessionId)

      // Should be called 3 times (main, appreciationPoints, artistStory)
      expect(mockClient.synthesizeSpeech).toHaveBeenCalledTimes(3)
    })

    it('should calculate correct section timings', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      const result = await generateAudioGuide(mockNarrative, mockSessionId)

      // Verify section timings are sequential
      expect(result.sections.main.start).toBe(0)
      expect(result.sections.appreciationPoints.start).toBe(result.sections.main.end)
      expect(result.sections.artistStory.start).toBe(result.sections.appreciationPoints.end)
    })

    it('should save audio file to disk', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await generateAudioGuide(mockNarrative, mockSessionId)

      expect(mockedFs.writeFileSync).toHaveBeenCalled()
    })

    it('should throw error when TTS client initialization fails', async () => {
      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => {
        throw new Error('Failed to initialize client')
      })

      await expect(generateAudioGuide(mockNarrative, mockSessionId)).rejects.toThrow(
        'Audio generation failed'
      )
    })

    it('should throw error when TTS API returns no audio content', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: null,
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await expect(generateAudioGuide(mockNarrative, mockSessionId)).rejects.toThrow(
        'Audio generation failed'
      )
    })

    it('should retry on TTS API failure', async () => {
      const mockClient = {
        synthesizeSpeech: jest
          .fn()
          .mockRejectedValueOnce(new Error('Temporary error'))
          .mockResolvedValueOnce([
            {
              audioContent: new Uint8Array(mockAudioBuffer),
            },
          ])
          .mockResolvedValueOnce([
            {
              audioContent: new Uint8Array(mockAudioBuffer),
            },
          ])
          .mockResolvedValueOnce([
            {
              audioContent: new Uint8Array(mockAudioBuffer),
            },
          ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      const result = await generateAudioGuide(mockNarrative, mockSessionId, 3)

      expect(result.audioUrl).toBeDefined()
      expect(mockClient.synthesizeSpeech).toHaveBeenCalled()
    })

    it('should throw error after max retries exceeded', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockRejectedValue(new Error('Persistent error')),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await expect(generateAudioGuide(mockNarrative, mockSessionId, 2)).rejects.toThrow(
        'TTS API error after 2 attempts'
      )
    })

    it('should generate URL with session ID', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      const result = await generateAudioGuide(mockNarrative, mockSessionId)

      expect(result.audioUrl).toContain(mockSessionId)
      expect(result.audioUrl).toContain('/api/audio/file/')
    })
  })

  describe('generateSectionAudio', () => {
    it('should generate audio for a single section', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      const result = await generateSectionAudio(
        mockNarrative.main,
        mockSessionId,
        'main'
      )

      expect(result.audioUrl).toBeDefined()
      expect(result.duration).toBeGreaterThan(0)
      expect(result.filePath).toBeDefined()
    })

    it('should include section name in filename', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockResolvedValue([
          {
            audioContent: new Uint8Array(mockAudioBuffer),
          },
        ]),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await generateSectionAudio(mockNarrative.main, mockSessionId, 'appreciation')

      expect(mockedFs.writeFileSync).toHaveBeenCalled()
      const callArgs = mockedFs.writeFileSync.mock.calls[0]
      const filePath = callArgs[0] as string
      expect(filePath).toContain('appreciation')
    })

    it('should throw error on TTS failure', async () => {
      const mockClient = {
        synthesizeSpeech: jest.fn().mockRejectedValue(new Error('TTS error')),
      }

      mockedTextToSpeech.TextToSpeechClient.mockImplementation(() => mockClient as any)
      mockedFs.existsSync.mockReturnValue(true)

      await expect(
        generateSectionAudio(mockNarrative.main, mockSessionId, 'main', 1)
      ).rejects.toThrow('Section audio generation failed')
    })
  })

  describe('cleanupAudioFiles', () => {
    it('should delete audio files', () => {
      mockedFs.existsSync.mockReturnValue(true)

      const filePaths = ['/path/to/audio1.mp3', '/path/to/audio2.mp3']
      cleanupAudioFiles(filePaths)

      expect(mockedFs.unlinkSync).toHaveBeenCalledTimes(2)
    })

    it('should handle non-existent files gracefully', () => {
      mockedFs.existsSync.mockReturnValue(false)

      const filePaths = ['/path/to/nonexistent.mp3']
      cleanupAudioFiles(filePaths)

      expect(mockedFs.unlinkSync).not.toHaveBeenCalled()
    })

    it('should continue cleanup even if one file fails', () => {
      mockedFs.existsSync.mockReturnValue(true)
      mockedFs.unlinkSync.mockImplementationOnce(() => {
        throw new Error('Permission denied')
      })

      const filePaths = ['/path/to/audio1.mp3', '/path/to/audio2.mp3']
      cleanupAudioFiles(filePaths)

      // Should still attempt to delete the second file
      expect(mockedFs.unlinkSync).toHaveBeenCalledTimes(2)
    })
  })

  describe('validateAudioFile', () => {
    it('should return true for valid audio file', () => {
      mockedFs.existsSync.mockReturnValue(true)
      mockedFs.statSync.mockReturnValue({
        isFile: () => true,
      } as any)

      const result = validateAudioFile('/path/to/audio.mp3')

      expect(result).toBe(true)
    })

    it('should return false for non-existent file', () => {
      mockedFs.existsSync.mockReturnValue(false)

      const result = validateAudioFile('/path/to/nonexistent.mp3')

      expect(result).toBe(false)
    })

    it('should return false for directory', () => {
      mockedFs.existsSync.mockReturnValue(true)
      mockedFs.statSync.mockReturnValue({
        isFile: () => false,
      } as any)

      const result = validateAudioFile('/path/to/directory')

      expect(result).toBe(false)
    })

    it('should handle stat errors gracefully', () => {
      mockedFs.existsSync.mockReturnValue(true)
      mockedFs.statSync.mockImplementation(() => {
        throw new Error('Permission denied')
      })

      const result = validateAudioFile('/path/to/audio.mp3')

      expect(result).toBe(false)
    })
  })
})
