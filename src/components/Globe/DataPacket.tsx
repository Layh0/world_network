import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sphere } from '@react-three/drei'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { servers } from '../../data/servers'
import { latLngToVector3, getArcPoint } from '../../utils/geoUtils'
import { isVisibleFromCamera } from '../../utils/visibilityUtils'

interface DataPacketProps {
  route: Route
  speed: number
  onComplete: () => void
  colorOverride?: string 
}

export function DataPacket({ route, speed, onComplete }: DataPacketProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const progressRef = useRef(0)
  const { camera } = useThree()
  
  const fromServer = servers.find(s => s.id === route.from)
  const toServer = servers.find(s => s.id === route.to)
  
  if (!fromServer || !toServer) return null

  const color = trafficColors[route.type]
  const start = latLngToVector3(fromServer.lat, fromServer.lng, 1.05)
  const end = latLngToVector3(toServer.lat, toServer.lng, 1.05)

  const worldPos = useRef(new THREE.Vector3())
  const earthCenter = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    if (!meshRef.current) return
    
    progressRef.current += delta * speed
    
    if (progressRef.current >= 1) {
      onComplete()
      progressRef.current = 0
    }
    
    const position = getArcPoint(start, end, progressRef.current, 0.3)
    meshRef.current.position.copy(position)
    
    // Проверяем видимость в мировых координатах
    if (meshRef.current.parent) {
      meshRef.current.parent.localToWorld(worldPos.current.copy(position))
      meshRef.current.parent.parent?.getWorldPosition(earthCenter.current)
      
      const visible = isVisibleFromCamera(worldPos.current, camera.position, earthCenter.current)
      meshRef.current.visible = visible
    }
  })

  return (
    <Sphere ref={meshRef} args={[0.015, 16, 16]}>
      <meshBasicMaterial color={color} />
    </Sphere>
  )
}