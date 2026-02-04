'use client'

import { useRef, useEffect, useState, memo, useCallback, ReactNode } from 'react'
import { useAppStore } from '@/lib/store'

interface CameraViewProps {
  onCapture: (image: Blob) => void
  onCancel: () => void
}

export const CameraView = memo(function CameraView({ onCapture, onCancel }: CameraViewProps): ReactNode {
  const { language } = useAppStore()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [useFileUpload, setUseFileUpload] = useState(false)

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      } catch (err) {
        setError('Camera access denied. Please enable camera permissions.')
      }
    }

    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach((track) => track.stop())
      }
    }
  }, [])

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsCapturing(true)
    try {
      onCapture(file as Blob)
      setIsCapturing(false)
    } catch (err) {
      setError('Failed to upload image. Please try again.')
      setIsCapturing(false)
    }
  }, [onCapture])

  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return

    setIsCapturing(true)
    try {
      const context = canvasRef.current.getContext('2d')
      if (!context) throw new Error('Could not get canvas context')

      canvasRef.current.width = videoRef.current.videoWidth
      canvasRef.current.height = videoRef.current.videoHeight
      context.drawImage(videoRef.current, 0, 0)

      // Convert canvas to blob using Promise
      const blob = await new Promise<Blob | null>((resolve) => {
        canvasRef.current?.toBlob((blob: Blob | null) => {
          resolve(blob)
        }, 'image/jpeg', 0.9)
      })

      if (blob) {
        onCapture(blob)
      } else {
        throw new Error('Failed to create image blob')
      }
      setIsCapturing(false)
    } catch (err) {
      setError('Failed to capture image. Please try again.')
      setIsCapturing(false)
    }
  }, [onCapture])

  return (
    <main 
      className="min-h-screen flex flex-col bg-dark-bg"
      role="main"
      aria-label={language === 'ko' ? '카메라 촬영 화면' : 'Camera capture screen'}
    >
      {/* Camera Feed or File Upload */}
      <div className="flex-1 relative overflow-hidden sm:pb-0 pb-32">
        {error ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center px-md sm:px-lg">
              <p 
                className="text-error text-body sm:text-heading-3 mb-lg"
                role="alert"
                aria-live="polite"
              >
                {error}
              </p>
              <button
                onClick={onCancel}
                className="btn-primary text-body"
                type="button"
                aria-label={language === 'ko' ? '홈 화면으로 돌아가기' : 'Go back to home screen'}
              >
                {language === 'ko' ? '돌아가기' : 'Go Back'}
              </button>
            </div>
          </div>
        ) : useFileUpload ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center px-md sm:px-lg">
              <p className="text-text-light text-body sm:text-heading-3 mb-lg font-semibold">
                {language === 'ko' ? '미술 작품 이미지 선택' : 'Select an artwork image'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                aria-label={language === 'ko' ? '미술 작품 이미지 업로드' : 'Upload artwork image'}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary text-body sm:text-heading-3 mb-lg"
                type="button"
                aria-label={language === 'ko' ? '이미지 파일 선택' : 'Choose image file'}
              >
                {language === 'ko' ? '이미지 선택' : 'Choose Image'}
              </button>
              <button
                onClick={() => setUseFileUpload(false)}
                className="btn-tertiary text-body sm:text-heading-3 block mx-auto"
                type="button"
                aria-label={language === 'ko' ? '카메라 사용' : 'Use camera instead'}
              >
                {language === 'ko' ? '카메라 사용' : 'Use Camera'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="w-full h-full flex items-center justify-center bg-dark-bg">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover sm:w-auto sm:h-auto sm:max-w-full sm:max-h-full"
                aria-label={language === 'ko' ? '미술 작품을 보여주는 라이브 카메라 피드' : 'Live camera feed showing artwork'}
              />

              {/* Framing Guide */}
              <div 
                className="absolute inset-0 flex items-center justify-center pointer-events-none px-md sm:px-lg sm:pb-0 pb-32"
                aria-hidden="true"
              >
                <div className="w-full h-full sm:w-96 sm:h-96 aspect-square border-2 border-accent-gold rounded-lg opacity-70" />
              </div>

              {/* Instructional Text */}
              <div className="absolute top-md sm:top-lg left-0 right-0 text-center px-md sm:px-lg">
                <p className="hidden sm:block text-text-light text-body sm:text-heading-3 font-semibold">
                  {language === 'ko' ? '전체 미술 작품을 프레임 내에 배치하세요' : 'Position the entire artwork within the frame'}
                </p>
                <p className="sm:hidden text-text-light text-caption font-semibold">
                  {language === 'ko' ? '작품을 프레임 내에 배치' : 'Position artwork in frame'}
                </p>
              </div>

              {/* Supplementary Tip */}
              <div className="absolute left-0 right-0 text-center px-md sm:px-lg bottom-md sm:bottom-lg">
                <p className="hidden sm:block text-text-medium text-caption sm:text-body-sm">
                  {language === 'ko' ? '작품 설명문을 포함하면 정확도가 향상됩니다' : 'Including text on the artwork placard improves accuracy'}
                </p>
                <p className="sm:hidden text-text-medium text-caption">
                  {language === 'ko' ? '설명문 포함 시 정확도 향상' : 'Include placard text for accuracy'}
                </p>
              </div>
            </div>

            {/* Mobile Floating Buttons */}
            <div className="sm:hidden absolute bottom-md left-md right-md flex gap-md z-10 bg-dark-secondary px-md py-md rounded-lg">
              <button
                onClick={onCancel}
                disabled={isCapturing}
                className="flex-1 btn-tertiary text-body"
                type="button"
                aria-label={language === 'ko' ? '카메라 촬영 취소' : 'Cancel camera capture'}
              >
                {language === 'ko' ? '취소' : 'Cancel'}
              </button>
              {!useFileUpload ? (
                <>
                  <button
                    onClick={handleCapture}
                    disabled={isCapturing || !!error}
                    className="flex-1 btn-primary text-body"
                    type="button"
                    aria-label={isCapturing 
                      ? (language === 'ko' ? '이미지 촬영 중' : 'Capturing image')
                      : (language === 'ko' ? '미술 작품 사진 촬영' : 'Capture artwork photo')}
                    aria-busy={isCapturing}
                  >
                    {isCapturing ? (language === 'ko' ? '촬영 중...' : 'Capturing...') : (language === 'ko' ? '촬영' : 'Capture')}
                  </button>
                  <button
                    onClick={() => setUseFileUpload(true)}
                    className="flex-1 btn-tertiary text-body"
                    type="button"
                    aria-label={language === 'ko' ? '대신 이미지 파일 업로드' : 'Upload image file instead'}
                  >
                    {language === 'ko' ? '파일' : 'File'}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setUseFileUpload(false)}
                  disabled={isCapturing}
                  className="flex-1 btn-primary text-body"
                  type="button"
                  aria-label={language === 'ko' ? '카메라 사용' : 'Use camera instead'}
                >
                  {language === 'ko' ? '카메라' : 'Camera'}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Controls */}
      <div className="hidden sm:flex bg-dark-secondary px-md sm:px-lg py-lg sm:py-xl gap-md sm:gap-lg">
        <button
          onClick={onCancel}
          disabled={isCapturing}
          className="flex-1 btn-tertiary text-body sm:text-heading-3"
          type="button"
          aria-label={language === 'ko' ? '카메라 촬영 취소' : 'Cancel camera capture'}
        >
          {language === 'ko' ? '취소' : 'Cancel'}
        </button>
        {!useFileUpload ? (
          <>
            <button
              onClick={handleCapture}
              disabled={isCapturing || !!error}
              className="flex-1 btn-primary text-body sm:text-heading-3"
              type="button"
              aria-label={isCapturing 
                ? (language === 'ko' ? '이미지 촬영 중' : 'Capturing image')
                : (language === 'ko' ? '미술 작품 사진 촬영' : 'Capture artwork photo')}
              aria-busy={isCapturing}
            >
              {isCapturing ? (language === 'ko' ? '촬영 중...' : 'Capturing...') : (language === 'ko' ? '촬영' : 'Capture')}
            </button>
            <button
              onClick={() => setUseFileUpload(true)}
              className="flex-1 btn-tertiary text-body sm:text-heading-3"
              type="button"
              aria-label={language === 'ko' ? '대신 이미지 파일 업로드' : 'Upload image file instead'}
            >
              {language === 'ko' ? '파일 업로드' : 'Upload File'}
            </button>
          </>
        ) : (
          <button
            onClick={() => setUseFileUpload(false)}
            disabled={isCapturing}
            className="flex-1 btn-primary text-body sm:text-heading-3"
            type="button"
            aria-label={language === 'ko' ? '카메라 사용' : 'Use camera instead'}
          >
            {language === 'ko' ? '카메라 사용' : 'Use Camera'}
          </button>
        )}
      </div>

      {/* Hidden Canvas for Image Capture */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </main>
  )
})
