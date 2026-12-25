import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as Controls } from 'three-stdlib'
import * as THREE from 'three'
import { EarthGroup } from './EarthGroup'
import { Sun } from './Sun'
import { positions } from '../../utils/networkUtils'
import { ORBIT_RADIUS } from '../../utils/sunUtils'
import { OrbitControls } from '@react-three/drei/core/OrbitControls'
import { Stars } from '@react-three/drei/core/Stars'
import { memo, useRef, useEffect } from 'react'
import type { Server } from '../../data/servers'

interface View {
  server: Server | null
}

function CameraFollower({ earth, view, reset }: {
  earth: React.RefObject<THREE.Group | null>
  view: View
  reset: () => void
}) {
  const controls = useRef<Controls>(null)
  const { camera, gl, size } = useThree()
  const previous = useRef(new THREE.Vector3())
  const pending = useRef(true)
  const lastClick = useRef(-Infinity)
  useEffect(() => { pending.current = true }, [view, size.width, size.height])
  useEffect(() => {
    const canvas = gl.domElement
    function down(e: PointerEvent) {
      if (e.button !== 2) return
      if (e.timeStamp - lastClick.current < 400) reset()
      lastClick.current = e.timeStamp
    }
    canvas.addEventListener('pointerdown', down)
    return () => canvas.removeEventListener('pointerdown', down)
  }, [gl, reset])

  useFrame(() => {
    if (!earth.current || !controls.current) return
    const center = earth.current.position
    const orbit = controls.current
    if (pending.current) {
      const direction = view.server
        ? positions.get(view.server.id)!.clone().applyQuaternion(earth.current.quaternion)
        : new THREE.Vector3(0.82, 0.63, 0.55)
      const distance = Math.max(view.server ? 2.65 : 3.5, 2.7 * size.height / size.width)
      orbit.target.copy(center)
      camera.position.copy(center).add(direction.setLength(distance))
      pending.current = false
      orbit.update()
    } else {
      const movement = previous.current.subVectors(center, previous.current)
      camera.position.add(movement)
      orbit.target.add(movement)
    }
    previous.current.copy(center)
  })
  return <OrbitControls ref={controls} minDistance={1.35} maxDistance={ORBIT_RADIUS * 3} />
}

function Atmosphere() {
  return <mesh scale={1.085}>
    <sphereGeometry args={[1, 64, 64]} />
    <shaderMaterial transparent depthWrite={false} side={THREE.BackSide}
      blending={THREE.AdditiveBlending}
      vertexShader={`
        varying float edge;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.);
          edge = abs(dot(normalize(normalMatrix * normal), normalize(p.xyz)));
          gl_Position = projectionMatrix * p;
        }`}
      fragmentShader={`
        varying float edge;
        void main() {
          gl_FragColor = vec4(.12,.48,1.,.55) * smoothstep(.0,.42,edge);
        }`} />
  </mesh>
}

interface Props {
  view: View
  selected: Server | null
  select: (server: Server | null) => void
  focus: (server: Server | null) => void
}

export default memo(function GlobeCanvas({ view, selected, select, focus }: Props) {
  const earth = useRef<THREE.Group>(null)
  return (
    <Canvas camera={{ position: [ORBIT_RADIUS + 2, 2, 2], fov: 50, near: 0.05, far: ORBIT_RADIUS * 10 }}
      dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <Stars radius={ORBIT_RADIUS * 4} depth={ORBIT_RADIUS} count={6000} factor={4} saturation={0} fade />
      <Sun />
      <EarthGroup groupRef={earth} selectedServer={selected} onSelectServer={select}>
        <Atmosphere />
      </EarthGroup>
      <CameraFollower earth={earth} view={view} reset={() => focus(null)} />
    </Canvas>
  )
})
