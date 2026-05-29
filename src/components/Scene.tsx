import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Grid } from '@react-three/drei'
import * as THREE from 'three'
import ParticleField from './ParticleField'
import FloatingObjects from './FloatingObjects'

interface SceneProps {
  mouse: { x: number; y: number }
  section: number
}

const SECTION_CAMERAS: Array<{ pos: [number, number, number]; look: [number, number, number] }> = [
  { pos: [0, 0, 14],   look: [0, 0, 0] },
  { pos: [-6, 2, 10],  look: [-3, 0, 0] },
  { pos: [6, -2, 10],  look: [3, 0, 0] },
  { pos: [0, -4, 12],  look: [0, -2, 0] },
]

function CameraRig({ mouse, section }: SceneProps) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3())
  const lookAt = useRef(new THREE.Vector3())

  useEffect(() => {
    const cam = SECTION_CAMERAS[section] ?? SECTION_CAMERAS[0]
    target.current.set(...cam.pos)
    lookAt.current.set(...cam.look)
  }, [section])

  useFrame(() => {
    camera.position.lerp(
      new THREE.Vector3(
        target.current.x + mouse.x * 1.5,
        target.current.y + mouse.y * 1.0,
        target.current.z
      ),
      0.03
    )
    camera.lookAt(
      lookAt.current.x + mouse.x * 0.5,
      lookAt.current.y + mouse.y * 0.5,
      lookAt.current.z
    )
  })

  return null
}

export default function Scene({ mouse, section }: SceneProps) {
  return (
    <>
      <CameraRig mouse={mouse} section={section} />

      <ambientLight intensity={0.1} />
      <pointLight position={[0, 10, 5]} intensity={2} color="#CA8A04" />
      <pointLight position={[-10, -5, -5]} intensity={1} color="#1C1917" />
      <spotLight
        position={[0, 20, 10]}
        angle={0.3}
        penumbra={1}
        intensity={1.5}
        color="#CA8A04"
        castShadow
      />

      <fog attach="fog" args={['#050508', 20, 60]} />

      <ParticleField />
      <FloatingObjects />

      <Grid
        position={[0, -6, 0]}
        args={[80, 80]}
        cellSize={2}
        cellThickness={0.3}
        cellColor="#CA8A04"
        sectionSize={10}
        sectionThickness={0.5}
        sectionColor="#78716C"
        fadeDistance={40}
        fadeStrength={2}
        infiniteGrid
      />
    </>
  )
}
