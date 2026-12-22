import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'
import { Earth } from './Earth'
import { Sun } from './Sun'
import { getEarthPosition } from '../../utils/sunUtils'

function CameraFollower() {
  const controlsRef = useRef<any>(null)
  const { camera } = useThree()
  const prevEarthPos = useRef(new THREE.Vector3())
  const initialized = useRef(false)

  useFrame(({ clock }) => {
    const earthPos = getEarthPosition(clock.getElapsedTime())
    const controls = controlsRef.current
    if (!controls) return

    if (!initialized.current) {
      prevEarthPos.current.copy(earthPos)
      controls.target.copy(earthPos)
      initialized.current = true
      return
    }

    // Дельта движения Земли
    const delta = earthPos.clone().sub(prevEarthPos.current)
    prevEarthPos.current.copy(earthPos)

    // Двигаем камеру и target на дельту
    camera.position.add(delta)
    controls.target.add(delta)
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={true}
      enablePan={true}
      enableRotate={true}
      minDistance={1.2}
      maxDistance={15}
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
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 1.5, 3], fov: 50 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.05} />
        <Stars radius={150} depth={80} count={7000} factor={4} saturation={0} fade speed={1} />
        <Sun />
        <Earth />
        <GlobeAtmosphere />
        <CameraFollower />
      </Canvas>
    </div>
  )
}