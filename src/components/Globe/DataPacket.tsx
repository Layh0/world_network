import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from '@react-three/drei'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { servers } from '../../data/servers'
import { latLngToVector3, getArcPoint } from '../../utils/geoUtils'

interface DataPacketProps {
  route: Route
  speed: number  // скорость анимации
  onComplete: () => void  // вызывается при достижении цели
}

export function DataPacket({ route, speed, onComplete }: DataPacketProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const progressRef = useRef(0)
  
  const fromServer = servers.find(s => s.id === route.from)
  const toServer = servers.find(s => s.id === route.to)
  
  if (!fromServer || !toServer) return null

  const color = trafficColors[route.type]
  const start = latLngToVector3(fromServer.lat, fromServer.lng, 1.01)
  const end = latLngToVector3(toServer.lat, toServer.lng, 1.01)

  useFrame((_, delta) => {
    if (!meshRef.current) return
    
    // Увеличиваем прогресс
    progressRef.current += delta * speed
    
    if (progressRef.current >= 1) {
      // Пакет достиг цели
      onComplete()
      progressRef.current = 0
    }
    
    // Вычисляем позицию на дуге
    const position = getArcPoint(start, end, progressRef.current, 0.3)
    meshRef.current.position.copy(position)
  })

  return (
    <Sphere ref={meshRef} args={[0.015, 16, 16]}>
      <meshBasicMaterial color={color} />
    </Sphere>
  )
}