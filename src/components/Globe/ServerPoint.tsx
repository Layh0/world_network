import { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sphere, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Server, serverTypeColors, servers } from '../../data/servers'
import { latLngToVector3 } from '../../utils/geoUtils'
import { getServerOffset } from '../../utils/serverUtils'
import { isVisibleFromCamera } from '../../utils/visibilityUtils'
import { useSimulationStore } from '../../store/useSimulationStore'

interface ServerPointProps {
  server: Server
  isSelected: boolean
  onSelect: (server: Server) => void
}

export function ServerPoint({ server, isSelected, onSelect }: ServerPointProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const { camera } = useThree()

  // Проверяем, находится ли сервер под атакой
  const attackTargetId = useSimulationStore((s) => s.attackTargetId)
  const isUnderAttack = attackTargetId === server.id

  const offsetCoords = getServerOffset(server, servers)
  const localPosition = latLngToVector3(offsetCoords.lat, offsetCoords.lng, 1.035)
  const color = serverTypeColors[server.type]

  // Цвет при атаке — красный
  const displayColor = isUnderAttack ? '#ff2244' : color

  const worldPos = useRef(new THREE.Vector3())

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const scale = hovered ? 1.8 : isSelected ? 1.5 : 1
      // При атаке пульсация быстрее и сильнее
      const speed = isUnderAttack ? 8 : 2
      const amplitude = isUnderAttack ? 0.3 : 0.15
      const pulse = Math.sin(clock.getElapsedTime() * speed) * amplitude + 1
      meshRef.current.scale.setScalar(scale * pulse)
    }

    // Свечение при атаке пульсирует ярче
    if (glowRef.current) {
      const glowSpeed = isUnderAttack ? 8 : 2
      const baseOpacity = isUnderAttack ? 0.7 : (hovered || isSelected ? 0.5 : 0.25)
      const glowPulse = Math.sin(clock.getElapsedTime() * glowSpeed) * 0.2 + 1
      const mat = glowRef.current.material as THREE.MeshBasicMaterial
      if (mat) {
        mat.opacity = baseOpacity * glowPulse
      }
    }

    if (groupRef.current) {
      groupRef.current.getWorldPosition(worldPos.current)

      const earthCenter = new THREE.Vector3()
      if (groupRef.current.parent) {
        groupRef.current.parent.getWorldPosition(earthCenter)
      }

      const visible = isVisibleFromCamera(worldPos.current, camera.position, earthCenter)
      groupRef.current.visible = visible
    }
  })

  return (
    <group ref={groupRef} position={localPosition}>
      {/* Hitbox для клика */}
      <Sphere
        args={[0.045, 16, 16]}
        onPointerOver={(e) => {
          if (!groupRef.current?.visible) return
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          if (!groupRef.current?.visible) return
          e.stopPropagation()
          if (e.delta < 5) onSelect(server)
        }}
        visible={false}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </Sphere>

      {/* Визуальная точка */}
      <Sphere ref={meshRef} args={[0.021, 16, 16]}>
        <meshBasicMaterial
          color={displayColor} toneMapped={false}
          depthWrite={true}
          depthTest={true}
        />
      </Sphere>

      {/* Свечение */}
      <Sphere ref={glowRef} args={[0.043, 16, 16]}>
        <meshBasicMaterial
          color={displayColor} toneMapped={false}
          transparent
          opacity={hovered || isSelected ? 0.5 : 0.25}
          depthWrite={true}
          depthTest={true}
        />
      </Sphere>

      {/* Tooltip */}
      {hovered && (
        <Html style={{ pointerEvents: "none" }} zIndexRange={[2, 1]} position={[0, 0.1, 0]}>
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.9)',
              color: '#fff',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              whiteSpace: 'nowrap',
              border: `2px solid ${displayColor}`,
              pointerEvents: 'none',
              boxShadow: `0 0 15px ${displayColor}60`,
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '4px', color: displayColor }}>
              {server.name}
              {isUnderAttack && <span style={{ marginLeft: '8px', color: '#ff2244' }}>⚠️ UNDER ATTACK</span>}
            </div>
            <div style={{ color: '#aaa', fontSize: '11px' }}>
              {server.city}, {server.country}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}
