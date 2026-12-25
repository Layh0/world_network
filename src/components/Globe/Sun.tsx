import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from '@react-three/drei/core/shapes'
import * as THREE from 'three'
import { SUN_RADIUS } from '../../utils/sunUtils'

const sunVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const sunFragment = `
  uniform float time;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0; float a = 0.5;
    for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }

  void main(){
    vec2 uv = vUv * 8.0;
    float n = fbm(uv + time * 0.15);
    float n2 = fbm(uv * 2.0 - time * 0.1);
    vec3 hot  = vec3(1.0, 0.9, 0.4);
    vec3 mid  = vec3(1.0, 0.5, 0.1);
    vec3 cool = vec3(0.7, 0.15, 0.0);
    vec3 col = mix(cool, mid, n);
    col = mix(col, hot, pow(n2, 1.5));
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Sun() {
  const matRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.time.value = clock.getElapsedTime()
  })

  return (
    <group position={[0, 0, 0]}>
      {/* Диск Солнца */}
      <Sphere args={[SUN_RADIUS, 64, 64]}>
        <shaderMaterial
          ref={matRef}
          vertexShader={sunVertex}
          fragmentShader={sunFragment}
          uniforms={{ time: { value: 0 } }}
          depthWrite={true}
          depthTest={true}
        />
      </Sphere>

      {/* Корона */}
      <Sphere args={[SUN_RADIUS * 1.05, 32, 32]}>
        <meshBasicMaterial
          color="#ff8800"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          depthWrite={false}  // ← корона не пишет в depth
          depthTest={false}   // ← корона всегда видна
        />
      </Sphere>
      <Sphere args={[SUN_RADIUS * 1.15, 32, 32]}>
        <meshBasicMaterial
          color="#ffaa33"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          depthWrite={false}
          depthTest={false}
        />
      </Sphere>

      {/* Свет */}
      <pointLight color="#fff6e0" intensity={80} distance={0} decay={0} />
    </group>
  )
}
