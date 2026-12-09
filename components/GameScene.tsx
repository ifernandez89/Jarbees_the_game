'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { Stats } from '@react-three/drei'
import { BeePlayer } from './BeePlayer'
import { FlightEffects } from './FlightEffects'
import { FollowCamera } from './FollowCamera'
import { GameHUD } from './GameHUD'
import { InfiniteTerrain } from './InfiniteTerrain'
import { DynamicSky } from './DynamicSky'
import { WeatherSystem } from './WeatherSystem'
import { WaterSurface } from './WaterSurface'
import { MobileTouchControls } from './MobileTouchControls'
import { useGameControls } from '@/hooks/useGameControls'
import { useGameStore } from '@/store/gameStore'
import { useAudio } from '@/hooks/useAudio'

import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useDayNightCycle } from '@/hooks/useDayNightCycle'

import { AmbientWildlife } from './AmbientWildlife'
import { HoloTacticalOverlay } from './HoloTacticalOverlay'
import { PeakBeacon3D } from './PeakBeacon3D'
import { AurenCompassHUD } from './AurenCompassHUD'
import { VillaAurenHub } from './VillaAurenHub'
import { CSAssaultWorld } from './CSAssaultWorld'

// Componente de la escena 3D
function Scene({ mobile }: { mobile: boolean }) {
  const { scene } = useThree()

  // Activar controles de teclado
  useGameControls(mobile)
  
  // Inicializar sistema de audio
  useAudio(mobile)
  
  const dayNightEnabled = useGameStore((state) => state.dayNightEnabled)
  const dayNightSpeed = useGameStore((state) => state.dayNightSpeed)
  const currentBiome = useGameStore((state) => state.currentBiome)
  const isPaused = useGameStore((state) => state.isPaused)
  const updateGameTime = useGameStore((state) => state.updateGameTime)

  const activeWorldScenario = useGameStore((state) => state.activeWorldScenario)

  const timeOfDay = useDayNightCycle(dayNightEnabled, dayNightSpeed)

  // Ciclo continuo de avance temporal del juego y color de fondo
  useFrame((_, delta) => {
    if (!isPaused && dayNightEnabled) {
      updateGameTime(delta)
    }
    // Sincronizar fondo del viewport con el horizonte del ciclo
    scene.background = new THREE.Color(timeOfDay.horizonColor)
  })

  return (
    <>
      {/* Sistema de cielo dinámico (Sol, Luna, Bóveda, Estrellas, Constelaciones y Nubes) */}
      {mobile ? (
        <>
          <ambientLight intensity={0.75} />
          <directionalLight position={[5, 10, 4]} intensity={1.8} />
        </>
      ) : (
        <DynamicSky enabled={dayNightEnabled} speed={dayNightSpeed} />
      )}
      
      {/* Sistema de clima dinámico (niebla atmosférica y partículas de viento) */}
      {!mobile && <WeatherSystem enabled={dayNightEnabled} />}

      {mobile ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1000, 1000]} />
            <meshLambertMaterial color="#43644c" />
          </mesh>
          <AmbientWildlife mobile />
        </>
      ) : activeWorldScenario === 'sanctuary_infinite' ? (
        <>
          {/* Terreno infinito procedural reactivo con árboles y rocas */}
          <InfiniteTerrain biome={currentBiome} seed={12345} />

          {/* Fauna voladora ambiental (Colibríes y Mariposas con animaciones reales) */}
          <AmbientWildlife />

          {/* Superficie de agua cristalina para lagos y valles */}
          <WaterSurface waterHeight={1.4} />

          {/* Villa Auren · Alpine Research Residence & WorldLab Hub */}
          <Suspense fallback={null}>
            <VillaAurenHub position={[0, 0, 0]} />
          </Suspense>
        </>
      ) : (
        /* Mapa 100% Original de Counter-Strike 1.6: cs_assault con almacén, puente y furgoneta */
        <Suspense fallback={null}>
          <CSAssaultWorld />
        </Suspense>
      )}

      {/* Abeja jugadora con fallback instantáneo y modelo 3D */}
      <BeePlayer mobile={mobile} />

      {/* Efectos audiovisuales de vuelo aerodinámico (estelas, cono Mach, ondas de choque y audio procedural) */}
      <FlightEffects />

      {/* Mapa Holográfico Táctico AR Flotante a la altura de la cadera (Guía de Rutas y Sitios Reales) */}
      {!mobile && <HoloTacticalOverlay />}

      {/* Baliza Holográfica 3D sobre la Cumbre Objetivo del Auren Navigation System (ANS) */}
      {!mobile && <PeakBeacon3D />}

      {/* Cámara en tercera persona */}
      <FollowCamera />
    </>
  )
}

export default function GameScene({ mobile }: { mobile: boolean }) {
  const enableStats = process.env.NEXT_PUBLIC_ENABLE_STATS === 'true'

  useEffect(() => {
    if (mobile && useGameStore.getState().selectedCharacter === 'iron_man') {
      useGameStore.getState().setSelectedCharacter('bee')
    }
  }, [mobile])

  // Prevenir scroll y gestos del navegador móvil en la página del juego
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    document.body.style.touchAction = 'none'
    return () => {
      document.body.style.overflow = 'auto'
      document.body.style.touchAction = 'auto'
    }
  }, [])

  return (
    <>
      <Canvas
        camera={{
          position: [0, 2.7, 1.8],
          fov: 65,
          near: 0.1,
          far: 1000,
        }}
        shadows={!mobile}
        dpr={mobile ? 1 : undefined}
        style={{
          width: '100vw',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          touchAction: 'none',
        }}
      >
        {/* Fondo inicial celeste para que nunca exista pantalla negra */}
        <color attach="background" args={['#5aa2f0']} />

        <Suspense fallback={null}>
          <Scene mobile={mobile} />
        </Suspense>
        
        {enableStats && <Stats />}
      </Canvas>

      {/* HUD del juego */}
      <GameHUD mobile={mobile} />

      {/* Brújula Horizontal Táctica Auren Navigation System (ANS - Dune UI Concept) */}
      {!mobile && <AurenCompassHUD />}

      {/* Controles táctiles para móvil */}
      <MobileTouchControls />
    </>
  )
}
