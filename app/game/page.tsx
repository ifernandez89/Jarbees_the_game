'use client'

import dynamic from 'next/dynamic'
import { useState, useEffect } from 'react'
import { isMobileDevice } from '@/utils/mobileDetect'

// Importar escena dinámicamente para evitar SSR issues
const GameScene = dynamic(() => import('@/components/GameScene'), {
  ssr: false,
  loading: () => (
    <div className="loading-screen">
      <div className="loading-spinner"></div>
      <p>PREPARANDO EXPERIENCIA DE VUELO...</p>
      <p style={{ fontSize: '0.8rem', marginTop: '20px', color: '#888' }}>
        Preparando el vuelo...
      </p>
    </div>
  )
})

export default function GamePage() {
  const [mobile, setMobile] = useState<boolean | null>(null)

  useEffect(() => {
    // Pequeño delay para asegurar que todo esté listo
    const timer = setTimeout(() => setMobile(isMobileDevice()), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {mobile !== null && <GameScene mobile={mobile} />}
    </main>
  )
}
