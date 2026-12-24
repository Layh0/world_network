import { useRef, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { routes, Route } from '../../data/routes'
import { servers } from '../../data/servers'
import { latLngToVector3 } from '../../utils/geoUtils'
import { ArcLine } from './ArcLine'
import { DataPacket } from './DataPacket'
import { AttackEffect } from './AttackEffect'
import { useSimulationStore } from '../../store/useSimulationStore'
import { useTrafficStore } from '../../store/useTrafficStore'

const trafficColorMap: Record<string, string> = {
  http: '#ffffff',
  dns: '#aa00ff',
  ssh: '#ff8800',
  attack: '#ff2244',
}

// Лимиты пакетов для оптимизации FPS
const MAX_NORMAL_PACKETS = 50
const MAX_ATTACK_PACKETS = 100
const TOTAL_PACKET_LIMIT = 150

export function TrafficManager() {
  const [activePackets, setActivePackets] = useState<Array<{
    id: string; route: Route; key: number; isAttack: boolean
  }>>([])
  const [explosions, setExplosions] = useState<Array<{
    id: string; position: THREE.Vector3; color: string; key: number
  }>>([])

  const packetId = useRef(0)
  const explosionId = useRef(0)
  const lastSpawn = useRef(0)
  const lastAttackSpawn = useRef(0)

  const { isPaused, trafficSpeed, attackTargetId } = useSimulationStore()
  const { addPacket } = useTrafficStore()

  useFrame(({ clock }) => {
    if (isPaused) return
    const time = clock.getElapsedTime()

    // Считаем текущее количество пакетов по типам
    const normalCount = activePackets.filter(p => !p.isAttack).length
    const attackCount = activePackets.filter(p => p.isAttack).length
    const totalCount = activePackets.length

    // Обычный трафик (с лимитом)
    if (
      time - lastSpawn.current > 1.2 / trafficSpeed &&
      normalCount < MAX_NORMAL_PACKETS &&
      totalCount < TOTAL_PACKET_LIMIT
    ) {
      lastSpawn.current = time
      const randomRoute = routes[Math.floor(Math.random() * routes.length)]
      const id = `packet-${packetId.current++}`
      setActivePackets(prev => [...prev, { id, route: randomRoute, key: packetId.current, isAttack: false }])
      addPacket(randomRoute.type)
    }

    // DDoS-атака (с отдельным лимитом)
    if (
      attackTargetId &&
      time - lastAttackSpawn.current > 0.15 &&
      attackCount < MAX_ATTACK_PACKETS &&
      totalCount < TOTAL_PACKET_LIMIT
    ) {
      lastAttackSpawn.current = time
      const target = servers.find(s => s.id === attackTargetId)
      if (target) {
        const sources = servers.filter(s => s.id !== attackTargetId)
        const source = sources[Math.floor(Math.random() * sources.length)]
        const attackRoute: Route = {
          id: `attack-${packetId.current}`,
          from: source.id,
          to: target.id,
          type: 'http',
          latency: 50,
        }
        const id = `packet-${packetId.current++}`
        setActivePackets(prev => [...prev, { id, route: attackRoute, key: packetId.current, isAttack: true }])
        addPacket('attack')
      }
    }
  })

  const handlePacketComplete = useCallback((pid: string, route: Route, isAttack: boolean) => {
    setActivePackets(prev => prev.filter(p => p.id !== pid))
    const toServer = servers.find(s => s.id === route.to)
    if (toServer) {
      const position = latLngToVector3(toServer.lat, toServer.lng, 1.08)
      const color = isAttack ? '#ff2244' : trafficColorMap[route.type]
      setExplosions(prev => [...prev, {
        id: `explosion-${explosionId.current++}`,
        position, color, key: explosionId.current,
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
          speed={p.isAttack ? 0.9 : 0.6 * trafficSpeed}
          colorOverride={p.isAttack ? '#ff2244' : undefined}
          onComplete={() => handlePacketComplete(p.id, p.route, p.isAttack)}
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