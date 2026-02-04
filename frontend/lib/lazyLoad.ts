import dynamic from 'next/dynamic'
import React from 'react'

/**
 * Lazy load components with loading fallback
 */
export function lazyLoadComponent<P extends object>(
  importFunc: () => Promise<{ default: React.ComponentType<P> }>,
  loadingComponent?: React.ComponentType
) {
  return dynamic(importFunc, {
    loading: loadingComponent || (() => <div>Loading...</div>),
    ssr: false,
  })
}

/**
 * Preload a component for faster rendering
 */
export function preloadComponent(
  importFunc: () => Promise<{ default: React.ComponentType<any> }>
) {
  if (typeof window !== 'undefined') {
    importFunc()
  }
}
