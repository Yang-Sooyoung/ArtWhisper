'use client'

import { LoadingScreen } from '@/components/LoadingScreen'
import { RouteGuard } from '@/components/RouteGuard'
import { useAppStore } from '@/lib/store'

export default function LoadingPage() {
  const { isLoading } = useAppStore()

  // Map loading stages based on what's being processed
  // This is a simplified version - in a real app, you might track more granular stages
  const stage = 'analyzing' as const

  return (
    <div id="main-content">
      <RouteGuard requiredState="none">
        {isLoading && <LoadingScreen stage={stage} progress={50} />}
      </RouteGuard>
    </div>
  )
}
