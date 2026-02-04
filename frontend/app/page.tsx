'use client'

import { useRouter } from 'next/navigation'
import { HomeScreen } from '@/components/HomeScreen'
import { useAppStore } from '@/lib/store'

export default function Home() {
  const router = useRouter()
  const { resetSession } = useAppStore()

  const handleStartCapture = () => {
    resetSession()
    router.push('/camera')
  }

  return (
    <div id="main-content">
      <HomeScreen onStartCapture={handleStartCapture} />
    </div>
  )
}
