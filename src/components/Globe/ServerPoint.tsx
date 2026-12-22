import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Server, serverTypeColors } from '../../data/servers'
import { latLngToVector3 } from '../../utils/geoUtils'

interface ServerPointProps {
  server: Server
  isSelected: boolean
  onSelect: (server: Server) => void
}

export function ServerPoint({ server, isSelected, onSelect }: ServerPointProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  
  // Позиция на поверхности Земли (радиус 1 + небольшой выступ)
  const position = latLngToVector3(server.lat, server.lng, 1.02)
  const color = serverTypeColors[server.type]
  
  // Анимация пульсации
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const scale = hovered ? 1.5 : isSelected ? 1.3 : 1
      const pulse = Math.sin(clock.getElapsedTime() * 2) * 0.1 + 1
      meshRef.current.scale.setScalar(scale * pulse)
    }
  })

  return (
    <group position={position}>
      {/* Точка сервера */}
      <Sphere
        ref={meshRef}
        args={[0.02, 16, 16]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(server)
        }}
      >
        <meshBasicMaterial color={color} />
      </Sphere>

      {/* Свечение вокруг точки */}
      <Sphere args={[0.04, 16, 16]}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered || isSelected ? 0.4 : 0.2}
        />
      </Sphere>

      {/* Tooltip при наведении */}
      {hovered && (
        <Html distanceFactor={1.5} position={[0, 0.05, 0]}>
          <div style={{
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            border: `1px solid ${color}`,
            pointerEvents: 'none',
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{server.name}</div>
            <div style={{ color: '#aaa' }}>{server.city}, {server.country}</div>
          </div>
        </Html>
      )}
    </group>
  )
}