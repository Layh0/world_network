import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from '@react-three/drei'
import * as THREE from 'three'

interface Particle {
  id: number
  velocity: THREE.Vector3
  life: number
  position: THREE.Vector3
}

interface AttackEffectProps {
  position: THREE.Vector3
  color: string
  onComplete: () => void
}

export function AttackEffect({ position, color, onComplete }: AttackEffectProps) {
  const [particles, setParticles] = useState<Particle[]>([])
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      const newParticles: Particle[] = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05
        ),
        life: 1.0,
        position: position.clone()
      }))
      setParticles(newParticles)
      initialized.current = true
    }
  }, [position])

  useFrame((_, delta) => {
    setParticles(prev => {
      const updated = prev.map(p => {
        if (p.life <= 0) return p
        
        const newLife = p.life - delta * 2
        const newPosition = p.position.clone().add(p.velocity)
        const newVelocity = p.velocity.clone().multiplyScalar(0.95)
        
        return {
          ...p,
          life: newLife,
          position: newPosition,
          velocity: newVelocity
        }
      })
      
      // Если все частицы мертвы
      if (updated.every(p => p.life <= 0)) {
        setTimeout(() => onComplete(), 100)
      }
      
      return updated
    })
  })

  return (
    <>
      {particles.map(particle => (
        particle.life > 0 && (
          <Sphere
            key={particle.id}
            args={[0.008 * particle.life, 8, 8]}
            position={[particle.position.x, particle.position.y, particle.position.z]}
          >
            <meshBasicMaterial
              color={color}
              transparent
              opacity={particle.life}
            />
          </Sphere>
        )
      ))}
    </>
  )
}