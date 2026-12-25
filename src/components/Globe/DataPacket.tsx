import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { createArc } from '../../utils/geoUtils'
import { positions } from '../../utils/networkUtils'
import { useSimulationStore } from '../../store/useSimulationStore'

interface Props {
  route: Route
  speed: number
  onComplete: () => void
  colorOverride?: string
}

export function DataPacket({ route, speed, onComplete, colorOverride }: Props) {
  const mesh = useRef<THREE.Mesh>(null)
  const progress = useRef(0)
  const start = positions.get(route.from)!
  const end = positions.get(route.to)!
  const sample = useMemo(() => createArc(start, end), [start, end])
  useFrame((_, delta) => {
    if (!mesh.current || progress.current >= 1 || useSimulationStore.getState().isPaused) return
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.25) * speed)
    sample(progress.current, mesh.current.position)
    if (progress.current === 1) onComplete()
  })
  return (
    <mesh ref={mesh} position={start}>
      <sphereGeometry args={[0.014, 12, 8]} />
      <meshBasicMaterial color={colorOverride ?? trafficColors[route.type]} toneMapped={false} />
    </mesh>
  )
}
