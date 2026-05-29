import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface FloatProps {
  position: [number, number, number]
  speed: number
  rotSpeed: [number, number, number]
  geometry: 'icosahedron' | 'torus' | 'octahedron' | 'torusknot' | 'dodecahedron'
  scale?: number
  wireframe?: boolean
}

function FloatMesh({ position, speed, rotSpeed, geometry, scale = 1, wireframe = false }: FloatProps) {
  const ref = useRef<THREE.Mesh>(null)
  const offset = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    ref.current.position.y = position[1] + Math.sin(t * speed + offset) * 0.5
    ref.current.rotation.x += rotSpeed[0]
    ref.current.rotation.y += rotSpeed[1]
    ref.current.rotation.z += rotSpeed[2]
  })

  const mat = (
    <meshStandardMaterial
      color="#CA8A04"
      wireframe={wireframe}
      transparent
      opacity={wireframe ? 0.4 : 0.15}
      emissive="#CA8A04"
      emissiveIntensity={wireframe ? 0.3 : 0.1}
      metalness={0.9}
      roughness={0.1}
    />
  )

  return (
    <mesh ref={ref} position={position} scale={scale}>
      {geometry === 'icosahedron'  && <icosahedronGeometry args={[1, 1]} />}
      {geometry === 'torus'        && <torusGeometry args={[1, 0.3, 16, 32]} />}
      {geometry === 'octahedron'   && <octahedronGeometry args={[1, 0]} />}
      {geometry === 'torusknot'    && <torusKnotGeometry args={[1, 0.3, 64, 8]} />}
      {geometry === 'dodecahedron' && <dodecahedronGeometry args={[1, 0]} />}
      {mat}
    </mesh>
  )
}

const OBJECTS: FloatProps[] = [
  { position: [-8, 2, -5],  speed: 0.5, rotSpeed: [0.003, 0.005, 0.002], geometry: 'icosahedron',  scale: 2,   wireframe: true },
  { position: [7, -1, -8],  speed: 0.4, rotSpeed: [0.002, 0.003, 0.004], geometry: 'torusknot',    scale: 1.5, wireframe: true },
  { position: [-5, -4, -3], speed: 0.6, rotSpeed: [0.004, 0.002, 0.003], geometry: 'octahedron',   scale: 1.8, wireframe: false },
  { position: [4, 4, -6],   speed: 0.3, rotSpeed: [0.001, 0.006, 0.002], geometry: 'torus',        scale: 2.2, wireframe: true },
  { position: [0, -3, -10], speed: 0.2, rotSpeed: [0.003, 0.002, 0.005], geometry: 'dodecahedron', scale: 3,   wireframe: true },
  { position: [-10, 0, -12],speed: 0.35,rotSpeed: [0.002, 0.004, 0.001], geometry: 'icosahedron',  scale: 1.2, wireframe: false },
  { position: [10, 2, -9],  speed: 0.45,rotSpeed: [0.005, 0.001, 0.003], geometry: 'octahedron',   scale: 1.5, wireframe: true },
]

export default function FloatingObjects() {
  return (
    <>
      {OBJECTS.map((props, i) => (
        <FloatMesh key={i} {...props} />
      ))}
    </>
  )
}
