import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Earth } from './Earth'
import { ServerPoint } from './ServerPoint'
import { TrafficManager } from './TrafficManager'
import { servers, Server } from '../../data/servers'
import { getEarthPosition, EARTH_ROTATION_SPEED } from '../../utils/sunUtils'

interface EarthGroupProps {
  selectedServer: Server | null
  onSelectServer: (s: Server) => void
}

export function EarthGroup({ selectedServer, onSelectServer }: EarthGroupProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (!groupRef.current) return
    groupRef.current.position.copy(getEarthPosition(t))
    groupRef.current.rotation.y += EARTH_ROTATION_SPEED
  })

  return (
    <group ref={groupRef}>
      <Earth />
      {servers.map(server => (
        <ServerPoint
          key={server.id}
          server={server}
          isSelected={selectedServer?.id === server.id}
          onSelect={onSelectServer}
        />
      ))}
      {/* трафик теперь ВНУТРИ группы Земли */}
      <TrafficManager />
    </group>
  )
}