import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Earth } from './Earth'
import { ServerPoint } from './ServerPoint'
import { TrafficManager } from './TrafficManager'
import { servers, Server } from '../../data/servers'
import { getEarthPosition, EARTH_ROTATION_SPEED } from '../../utils/sunUtils'
import { useSimulationStore } from '../../store/useSimulationStore'

interface Props {
  selectedServer: Server | null
  onSelectServer: (s: Server) => void
  groupRef: React.RefObject<THREE.Group | null>
  children: React.ReactNode
}

export function EarthGroup({ selectedServer, onSelectServer, groupRef, children }: Props) {
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    if (!useSimulationStore.getState().isPaused) elapsed.current += Math.min(delta, 0.25)
    group.position.copy(getEarthPosition(elapsed.current))
    group.rotation.y = elapsed.current * EARTH_ROTATION_SPEED * 60
  }, -2)

  return (
    <group ref={groupRef}>
      <Earth />
      {children}
      {servers.map(server => (
        <ServerPoint key={server.id} server={server}
          isSelected={selectedServer?.id === server.id} onSelect={onSelectServer} />
      ))}
      <TrafficManager />
    </group>
  )
}
