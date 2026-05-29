import { useState, useEffect, useRef, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import Scene from './components/Scene'
import HUD from './components/HUD'

export default function App() {
  const [section, setSection] = useState(0)
  const mouse = useRef({ x: 0, y: 0 })
  const [mouseLive, setMouseLive] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: -(e.clientY / window.innerHeight - 0.5) * 2,
      }
      setMouseLive({ ...mouse.current })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    if (e.deltaY > 0) setSection(s => Math.min(s + 1, 3))
    else setSection(s => Math.max(s - 1, 0))
  }, [])

  useEffect(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // Touch swipe
  const touchStart = useRef(0)
  useEffect(() => {
    const onStart = (e: TouchEvent) => { touchStart.current = e.touches[0].clientY }
    const onEnd = (e: TouchEvent) => {
      const delta = touchStart.current - e.changedTouches[0].clientY
      if (delta > 50) setSection(s => Math.min(s + 1, 3))
      if (delta < -50) setSection(s => Math.max(s - 1, 0))
    }
    window.addEventListener('touchstart', onStart)
    window.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#050508' }}>
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 14], fov: 60 }}
        style={{ position: 'absolute', inset: 0 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Scene mouse={mouseLive} section={section} />
        </Suspense>
      </Canvas>

      {/* HUD Overlay */}
      <HUD section={section} onNav={setSection} />

      {/* Corner decorations */}
      <div className="corner corner-tl" />
      <div className="corner corner-tr" />
      <div className="corner corner-bl" />
      <div className="corner corner-br" />

      {/* Scanline */}
      <div className="scanline" />

      {/* Noise */}
      <div className="noise" />
    </div>
  )
}
