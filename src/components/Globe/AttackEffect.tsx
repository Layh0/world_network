import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSimulationStore } from '../../store/useSimulationStore'

interface Props {
  position: THREE.Vector3
  color: string
  onComplete: () => void
}

export function AttackEffect({ position, color, onComplete }: Props) {
  const mesh = useRef<THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>>(null)
  const age = useRef(0)
  useFrame((_, delta) => {
    const { isPaused, trafficSpeed } = useSimulationStore.getState()
    if (!mesh.current || isPaused || age.current >= 1) return
    age.current += Math.min(delta, 0.25) * trafficSpeed * 2.5
    mesh.current.scale.setScalar(0.025 + age.current * 0.09)
    mesh.current.material.opacity = Math.max(0, 1 - age.current) * 0.65
    if (age.current >= 1) onComplete()
  })
  return (
    <mesh ref={mesh} position={position} scale={0.025}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshBasicMaterial color={color} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
