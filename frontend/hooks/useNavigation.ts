'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export function useNavigation() {
  const router = useRouter()
  const { pushHistory, popHistory, artwork, audioGuide } = useAppStore()

  // Track navigation history
  const navigate = useCallback(
    (path: string) => {
      pushHistory(path)
      router.push(path)
    },
    [router, pushHistory]
  )

  // Handle back navigation with validation
  const goBack = useCallback(() => {
    const previousPath = popHistory()
    if (previousPath) {
      router.push(previousPath)
    } else {
      router.push('/')
    }
  }, [router, popHistory])

  // Validate route access based on session state
  const canAccessRoute = useCallback(
    (path: string): boolean => {
      switch (path) {
        case '/audio-guide':
          return !!(artwork && audioGuide)
        case '/completion':
          return !!artwork
        case '/camera':
          return true
        case '/':
          return true
        default:
          return false
      }
    },
    [artwork, audioGuide]
  )

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      goBack()
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [goBack])

  return {
    navigate,
    goBack,
    canAccessRoute,
  }
}
