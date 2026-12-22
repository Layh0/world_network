import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere, useTexture } from '@react-three/drei'
import * as THREE from 'three'

export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null)

  // Текстуры ночной Земли
  const [nightMap, bumpMap, specularMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-night.jpg',       // Ночные огни городов
    'https://unpkg.com/three-globe/example/img/earth-topology.png',    // Рельеф
    'https://unpkg.com/three-globe/example/img/earth-water.png'        // Океаны
  ])

  // Медленное вращение Земли
  useFrame(() => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.0001
    }
  })

  return (
    <Sphere ref={earthRef} args={[1, 64, 64]}>
      <meshPhongMaterial
        map={nightMap}
        emissiveMap={nightMap}        // Огни городов будут СВЕТЯТСЯ
        emissive={new THREE.Color('#ffffff')}
        emissiveIntensity={1}       // Яркость свечения (0-1)
        bumpMap={bumpMap}
        bumpScale={0.05}
        specularMap={specularMap}
        specular={new THREE.Color('#333333')}
        shininess={15}
      />
    </Sphere>
  )
}