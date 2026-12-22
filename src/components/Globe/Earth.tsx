import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { getEarthPosition, SUN_POSITION } from '../../utils/sunUtils'

const earthVertex = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const earthFragment = `
  uniform sampler2D dayTexture;
  uniform sampler2D nightTexture;
  uniform vec3 sunPosition;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    // Направление от точки на Земле к Солнцу
    vec3 L = normalize(sunPosition - vWorldPos);
    float cosAngle = dot(N, L);

    float dayFactor = smoothstep(-0.15, 0.25, cosAngle);

    vec3 day   = texture2D(dayTexture, vUv).rgb;
    vec3 night = texture2D(nightTexture, vUv).rgb * 2.2;

    vec3 color = mix(night, day, dayFactor);
    float diff = max(0.0, cosAngle);
    color = mix(color, day * (0.2 + 0.8 * diff), dayFactor);

    // Атмосферное свечение на терминаторе
    float rim = 1.0 - abs(cosAngle);
    color += vec3(0.15, 0.35, 0.7) * pow(rim, 4.0) * 0.6;

    gl_FragColor = vec4(color, 1.0);
  }
`

export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const [dayMap, nightMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  ])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (earthRef.current) {
      // Позиция на орбите
      earthRef.current.position.copy(getEarthPosition(t))
      // Вращение вокруг своей оси
      earthRef.current.rotation.y += 0.0001
    }
    if (matRef.current) {
      // Солнце всегда в центре
      matRef.current.uniforms.sunPosition.value.copy(SUN_POSITION)
    }
  })

  return (
    <Sphere ref={earthRef} args={[0.5, 64, 64]}>
      <shaderMaterial
        ref={matRef}
        vertexShader={earthVertex}
        fragmentShader={earthFragment}
        uniforms={{
          dayTexture: { value: dayMap },
          nightTexture: { value: nightMap },
          sunPosition: { value: new THREE.Vector3() },
        }}
      />
    </Sphere>
  )
}