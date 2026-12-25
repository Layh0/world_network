import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { routes, Route, trafficColors } from '../../data/routes'
import { servers } from '../../data/servers'
import { attackScenarios } from '../../data/attackScenarios'
import { positions } from '../../utils/networkUtils'
import { ArcLine } from './ArcLine'
import { DataPacket } from './DataPacket'
import { AttackEffect } from './AttackEffect'
import { useSimulationStore } from '../../store/useSimulationStore'
import { useTrafficStore } from '../../store/useTrafficStore'

interface Packet {
  id: number
  route: Route
  attack: boolean
}

export function TrafficManager() {
  const [packets, setPackets] = useState<Packet[]>([])
  const [effects, setEffects] = useState<Packet[]>([])
  const nextId = useRef(0)
  const normalCredit = useRef(0)
  const attackCredit = useRef(0)
  const { isPaused, trafficSpeed, attackTargetId } = useSimulationStore()
  const scenario = attackScenarios.find(s => s.targetServerId === attackTargetId)
  const addPacket = useTrafficStore(s => s.addPacket)

  useFrame((_, delta) => {
    if (isPaused) return
    const dt = Math.min(delta, 0.25) * trafficSpeed
    normalCredit.current += dt / 1.2
    attackCredit.current = scenario ? attackCredit.current + dt * scenario.intensity : 0
    const batch: Packet[] = []
    if (normalCredit.current >= 1) {
      normalCredit.current--
      const route = routes[Math.floor(Math.random() * routes.length)]
      batch.push({ id: nextId.current++, route, attack: false })
      addPacket(route.type)
    }
    if (scenario && attackCredit.current >= 1) {
      const sources = servers.filter(s => s.id !== scenario.targetServerId)
      while (attackCredit.current >= 1) {
        attackCredit.current--
        const id = nextId.current++
        const from = sources[Math.floor(Math.random() * sources.length)].id
        const route: Route = {
          id: 'scenario-' + id, from, to: scenario.targetServerId, type: 'http', latency: 50,
        }
        batch.push({ id, route, attack: true })
        addPacket('attack')
      }
    }
    if (batch.length) setPackets(prev => prev.concat(batch))
  })

  function complete(packet: Packet) {
    setPackets(prev => prev.filter(p => p.id !== packet.id))
    setEffects(prev => [...prev, packet])
  }

  return <>
    {routes.map(route => <ArcLine key={route.id} route={route} />)}
    {packets.map(p => (
      <DataPacket key={p.id} route={p.route} speed={trafficSpeed * (p.attack ? 0.9 : 0.6)}
        colorOverride={p.attack ? '#ff365e' : undefined} onComplete={() => complete(p)} />
    ))}
    {effects.map(p => (
      <AttackEffect key={p.id} position={positions.get(p.route.to)!}
        color={p.attack ? '#ff365e' : trafficColors[p.route.type]}
        onComplete={() => setEffects(prev => prev.filter(e => e.id !== p.id))} />
    ))}
  </>
}
