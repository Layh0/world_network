import * as THREE from 'three'

export const ORBIT_RADIUS = 200
export const ORBIT_SPEED = 0.0001
export const EARTH_ROTATION_SPEED = 0.00005

export const SUN_POSITION = new THREE.Vector3(0, 0, 0)
export const SUN_RADIUS = 2

export function getEarthPosition(elapsed: number): THREE.Vector3 {
  const angle = elapsed * ORBIT_SPEED
  return new THREE.Vector3(
    Math.cos(angle) * ORBIT_RADIUS,
    0,
    Math.sin(angle) * ORBIT_RADIUS,
  )
}