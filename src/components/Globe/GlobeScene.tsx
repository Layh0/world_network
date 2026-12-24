import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { useRef, useState, useEffect, useCallback } from 'react'
import * as THREE from 'three'
import { EarthGroup } from './EarthGroup'
import { Sun } from './Sun'
import { ServerInfo } from '../UI/ServerInfo'
import { ControlPanel } from '../UI/ControlPanel'
import { TrafficStats } from '../UI/TrafficStats'
import { Legend } from '../UI/Legend'
import { Server } from '../../data/servers'
import { getEarthPosition, ORBIT_RADIUS } from '../../utils/sunUtils'

function CameraFollower() {
  const controlsRef = useRef<any>(null)
  const { camera, gl } = useThree()
  const prevEarthPos = useRef(new THREE.Vector3())
  const initialized = useRef(false)
  const isResetting = useRef(false)
  const resetProgress = useRef(0)
  const lastRightClick = useRef(0)

  const initialOffset = new THREE.Vector3(0, 2, 5)

  // Двойной ПКМ = сброс камеры
  useEffect(() => {
    const canvas = gl.domElement

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 2) return // только правая кнопка
      const now = performance.now()
      if (now - lastRightClick.current < 400) {
        // двойной клик ПКМ
        isResetting.current = true
        resetProgress.current = 0
      }
      lastRightClick.current = now
    }

    canvas.addEventListener('pointerdown', handlePointerDown)
    return () => canvas.removeEventListener('pointerdown', handlePointerDown)
  }, [gl])

  useFrame(({ clock }) => {
    const earthPos = getEarthPosition(clock.getElapsedTime())
    const controls = controlsRef.current
    if (!controls) return

    // Анимация возврата камеры
    if (isResetting.current) {
      resetProgress.current += 0.04

      const targetPos = earthPos.clone().add(initialOffset)
      camera.position.lerp(targetPos, 0.1)
      controls.target.lerp(earthPos, 0.1)
      controls.update()

      if (resetProgress.current >= 1) {
        isResetting.current = false
        prevEarthPos.current.copy(earthPos)
      }
      return
    }

    // Обычное следование за Землёй
    if (!initialized.current) {
      prevEarthPos.current.copy(earthPos)
      controls.target.copy(earthPos)
      camera.position.copy(earthPos).add(initialOffset)
      initialized.current = true
      return
    }

    const delta = earthPos.clone().sub(prevEarthPos.current)
    prevEarthPos.current.copy(earthPos)

    camera.position.add(delta)
    controls.target.add(delta)
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom
      enablePan
      enableRotate
      minDistance={1.5}
      maxDistance={ORBIT_RADIUS * 3}
    />
  )
}

function GlobeAtmosphere() {
  return (
    <mesh scale={1.08}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity;
          }
        `}
      />
    </mesh>
  )
}

export function GlobeScene() {
  const [selectedServer, setSelectedServer] = useState<Server | null>(null)

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden', position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 2, 5], fov: 50, near: 0.1, far: ORBIT_RADIUS * 10 }}
        gl={{ antialias: true, alpha: true, logarithmicDepthBuffer: true }}
      >
        <ambientLight intensity={0.05} />
        <Stars radius={ORBIT_RADIUS * 4} depth={ORBIT_RADIUS} count={9000} factor={4} saturation={0} fade speed={1} />
        <Sun />
        <EarthGroup selectedServer={selectedServer} onSelectServer={setSelectedServer} />
        <GlobeAtmosphere />
        <CameraFollower />
      </Canvas>

      <ServerInfo server={selectedServer} onClose={() => setSelectedServer(null)} />
      <ControlPanel />
      <TrafficStats />
      <Legend />
    </div>
  )
}