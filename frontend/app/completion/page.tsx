'use client'

import { useRouter } from 'next/navigation'
import { CompletionScreen } from '@/components/CompletionScreen'
import { RouteGuard } from '@/components/RouteGuard'
import { useAppStore } from '@/lib/store'

export default function CompletionPage() {
  const router = useRouter()
  const { resetSession } = useAppStore()

  const handleNextArtwork = () => {
    resetSession()
    router.push('/camera')
  }

  const handleHome = () => {
    resetSession()
    router.push('/')
  }

  return (
    <div id="main-content">
      <RouteGuard requiredState="artwork" fallbackPath="/">
        <CompletionScreen
          onNextArtwork={handleNextArtwork}
          onHome={handleHome}
        />
      </RouteGuard>
    </div>
  )
}
