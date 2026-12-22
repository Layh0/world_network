import { useRef, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { routes, Route } from '../../data/routes'
import { servers } from '../../data/servers'
import { latLngToVector3 } from '../../utils/geoUtils'
import { ArcLine } from './ArcLine'
import { DataPacket } from './DataPacket'
import { AttackEffect } from './AttackEffect'

const trafficColorMap: Record<string, string> = {
  http: '#ffffff',
  dns: '#aa00ff',
  ssh: '#ff8800',
}

export function TrafficManager() {
  const [activePackets, setActivePackets] = useState<Array<{
    id: string; route: Route; key: number
  }>>([])
  const [explosions, setExplosions] = useState<Array<{
    id: string; position: THREE.Vector3; color: string; key: number
  }>>([])

  const packetId = useRef(0)
  const explosionId = useRef(0)
  const lastSpawn = useRef(0)

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()
    // гарантированный спавн пакета каждые 1.2 сек
    if (time - lastSpawn.current > 1.2) {
      lastSpawn.current = time
      const randomRoute = routes[Math.floor(Math.random() * routes.length)]
      const id = `packet-${packetId.current++}`
      setActivePackets(prev => [...prev, { id, route: randomRoute, key: packetId.current }])
    }
  })

  const handlePacketComplete = useCallback((packetIdStr: string, route: Route) => {
    setActivePackets(prev => prev.filter(p => p.id !== packetIdStr))
    const toServer = servers.find(s => s.id === route.to)
    if (toServer) {
      const position = latLngToVector3(toServer.lat, toServer.lng, 1.01)
      setExplosions(prev => [...prev, {
        id: `explosion-${explosionId.current++}`,
        position,
        color: trafficColorMap[route.type],
        key: explosionId.current,
      }])
    }
  }, [])

  const handleExplosionComplete = useCallback((expId: string) => {
    setExplosions(prev => prev.filter(e => e.id !== expId))
  }, [])

  return (
    <>
      {routes.map(route => <ArcLine key={route.id} route={route} />)}

      {activePackets.map(p => (
        <DataPacket
          key={p.key}
          route={p.route}
          speed={0.6}
          onComplete={() => handlePacketComplete(p.id, p.route)}
        />
      ))}

      {explosions.map(e => (
        <AttackEffect
          key={e.key}
          position={e.position}
          color={e.color}
          onComplete={() => handleExplosionComplete(e.id)}
        />
      ))}
    </>
  )
}