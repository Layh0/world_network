import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import type { OrbitControls as Controls } from 'three-stdlib'
import { useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import { Crosshair, Globe2, Search, X } from 'lucide-react'
import { EarthGroup } from './EarthGroup'
import { Sun } from './Sun'
import { ServerInfo } from '../UI/ServerInfo'
import { ControlPanel } from '../UI/ControlPanel'
import { TrafficStats } from '../UI/TrafficStats'
import { Legend } from '../UI/Legend'
import { Server, servers, serverTypeColors } from '../../data/servers'
import { positions } from '../../utils/networkUtils'
import { ORBIT_RADIUS } from '../../utils/sunUtils'
import { useSimulationStore } from '../../store/useSimulationStore'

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

export function GlobeScene() {
  const [view, setView] = useState<View>({ server: null })
  const [selected, select] = useState<Server | null>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(false)
  const earth = useRef<THREE.Group>(null)
  const paused = useSimulationStore(s => s.isPaused)
  const results = servers.filter(s => [s.name, s.company, s.city, s.country, s.type]
    .some(field => field.toLowerCase().includes(query.trim().toLowerCase())))
  function focus(server: Server | null) {
    document.querySelector("main")?.scrollTo({ top: 0 })
    select(server)
    setView({ server })
    setSearch(false)
    setQuery('')
  }
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSearch(false)
        select(null)
        setQuery('')
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  return <main>
    <div className="scene">
      <Canvas camera={{ position: [ORBIT_RADIUS + 2, 2, 2], fov: 50, near: 0.05, far: ORBIT_RADIUS * 10 }}
        dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <Stars radius={ORBIT_RADIUS * 4} depth={ORBIT_RADIUS} count={6000} factor={4} saturation={0} fade />
        <Sun />
        <EarthGroup groupRef={earth} selectedServer={selected} onSelectServer={select}>
          <Atmosphere />
        </EarthGroup>
        <CameraFollower earth={earth} view={view} reset={() => focus(null)} />
      </Canvas>
    </div>
    <header>
      <Globe2 className="logo" size={28} />
      <strong>World Network</strong>
      <span className="status" style={{ color: paused ? '#ffc871' : undefined }}>
        <i />{paused ? 'Пауза' : 'Симуляция'}
      </span>
      <div className="search" onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setSearch(false)
      }}>
        <Search size={16} />
        <input aria-label="Поиск сервера" placeholder="Сервер, город или страна"
          value={query} onClick={() => setSearch(true)} onFocus={() => setSearch(true)}
          onChange={e => { setQuery(e.target.value); setSearch(true) }}
          onKeyDown={e => { if (e.key === 'Enter' && results.length) focus(results[0]) }} />
        {query && <button aria-label="Очистить" onClick={() => setQuery('')}><X size={15}/></button>}
        {search && <div className="results panel">
          {results.map(s => <button key={s.id} onClick={() => focus(s)}>
            <i style={{ color: serverTypeColors[s.type] }}/>{s.name}<small>{s.city}</small>
          </button>)}
          {!results.length && <p>Серверы не найдены</p>}
        </div>}
      </div>
      <button title="Вернуть общий вид" aria-label="Вернуть общий вид" onClick={() => focus(null)}>
        <Crosshair size={19}/>
      </button>
    </header>
    <aside><TrafficStats/><ControlPanel onFocus={focus}/></aside>
    <ServerInfo server={selected} onClose={() => select(null)} onFocus={focus} />
    <Legend/>
  </main>
}
