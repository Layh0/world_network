import day from '../../../node_modules/three-globe/example/img/earth-blue-marble.jpg'
import night from '../../../node_modules/three-globe/example/img/earth-night.jpg'
import { useRef } from 'react'
import { useTexture } from '@react-three/drei/core/Texture'
import { Sphere } from '@react-three/drei/core/shapes'
import * as THREE from 'three'
import { SUN_POSITION } from '../../utils/sunUtils'

const earthVertex = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying float vDepth;
  
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const earthFragment = `
  uniform sampler2D dayTexture;
  uniform sampler2D nightTexture;
  uniform vec3 sunPosition;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying float vDepth;
  
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(sunPosition - vWorldPos);
    float cosAngle = dot(N, L);
    float dayFactor = smoothstep(-0.15, 0.25, cosAngle);
    vec3 day   = texture2D(dayTexture, vUv).rgb;
    vec3 night = texture2D(nightTexture, vUv).rgb * 1.65;
    vec3 color = mix(night, day, dayFactor);
    float diff = max(0.0, cosAngle);
    color = mix(color, day * (0.2 + 0.8 * diff), dayFactor);
    float rim = 1.0 - abs(cosAngle);
    color += vec3(0.15, 0.35, 0.7) * pow(rim, 4.0) * 0.6;
    gl_FragColor = vec4(color + vec3(0.015, 0.055, 0.12), 1.0);

  }
`

export function Earth() {
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const [dayMap, nightMap] = useTexture([day, night])

  return (
    <Sphere args={[1, 64, 64]}>
      <shaderMaterial
        ref={matRef}
        vertexShader={earthVertex}
        fragmentShader={earthFragment}
        uniforms={{
          dayTexture: { value: dayMap },
          nightTexture: { value: nightMap },
          sunPosition: { value: SUN_POSITION.clone() },
        }}
        transparent={false}   // ← Земля непрозрачная
        depthWrite={true}     // ← пишет в буфер глубины
        depthTest={true}     // ← важно: тестирует глубину
      />
    </Sphere>
  )
}
