import { useEffect, useRef, useState } from 'react'

interface UseCameraOptions {
  onError?: (error: Error) => void
}

export const useCamera = (options?: UseCameraOptions) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [isActive, setIsActive] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)

  // Initialize camera stream
  const startCamera = async () => {
    try {
      setError(null)

      // Check if camera permission is already granted
      const permissionStatus = await navigator.permissions.query({
        name: 'camera' as PermissionName,
      })
      setHasPermission(permissionStatus.state === 'granted')

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setIsActive(true)
      setHasPermission(true)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to access camera')
      setError(error)
      setHasPermission(false)
      options?.onError?.(error)
    }
  }

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop())
      streamRef.current = null
    }
    setIsActive(false)
  }

  // Capture image from video stream
  const captureImage = async (): Promise<Blob | null> => {
    if (!videoRef.current || !canvasRef.current) {
      const error = new Error('Camera not initialized')
      setError(error)
      options?.onError?.(error)
      return null
    }

    try {
      const context = canvasRef.current.getContext('2d')
      if (!context) {
        throw new Error('Failed to get canvas context')
      }

      canvasRef.current.width = videoRef.current.videoWidth
      canvasRef.current.height = videoRef.current.videoHeight

      context.drawImage(videoRef.current, 0, 0)

      return new Promise((resolve) => {
        canvasRef.current!.toBlob((blob: Blob | null) => {
          resolve(blob)
        }, 'image/jpeg', 0.9)
      })
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to capture image')
      setError(error)
      options?.onError?.(error)
      return null
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  return {
    videoRef,
    canvasRef,
    isActive,
    error,
    hasPermission,
    startCamera,
    stopCamera,
    captureImage,
  }
}
