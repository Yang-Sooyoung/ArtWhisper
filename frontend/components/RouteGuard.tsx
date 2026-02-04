'use client'

import { useRouter } from 'next/navigation'
import { useEffect, ReactNode } from 'react'
import { useAppStore } from '@/lib/store'

interface RouteGuardProps {
  requiredState: 'artwork' | 'audioGuide' | 'none'
  children: ReactNode
  fallbackPath?: string
}

export function RouteGuard({
  requiredState,
  children,
  fallbackPath = '/',
}: RouteGuardProps) {
  const router = useRouter()
  const { artwork, audioGuide } = useAppStore()

  useEffect(() => {
    let isValid = true

    switch (requiredState) {
      case 'artwork':
        isValid = !!artwork
        break
      case 'audioGuide':
        isValid = !!(artwork && audioGuide)
        break
      case 'none':
        isValid = true
        break
    }

    if (!isValid) {
      router.push(fallbackPath)
    }
  }, [artwork, audioGuide, requiredState, router, fallbackPath])

  // Determine if we should render
  let shouldRender = true

  switch (requiredState) {
    case 'artwork':
      shouldRender = !!artwork
      break
    case 'audioGuide':
      shouldRender = !!(artwork && audioGuide)
      break
    case 'none':
      shouldRender = true
      break
  }

  if (!shouldRender) {
    return null
  }

  return <>{children}</>
}
