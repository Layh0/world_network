import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { Earth } from './Earth.tsx'

export function GlobeScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden' }}>
      <Canvas 
        camera={{ position: [0, 0, 3], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Освещение */}
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, -5, -5]} intensity={0.5} />

        {/* Звездное небо на фоне */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* Наша Земля */}
        <Earth />

        {/* Управление камерой мышкой */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={false} 
          minDistance={1.5} 
          maxDistance={10} 
          autoRotate={false}
        />
      </Canvas>
    </div>
  )
}