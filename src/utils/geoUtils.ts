import * as THREE from 'three'

export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

export function getArcPoint(
  start: THREE.Vector3,
  end: THREE.Vector3,
  progress: number,
  height: number = 0.3
): THREE.Vector3 {
  const radius = start.length() + (end.length() - start.length()) * progress
  const lift = start.distanceTo(end) * height * Math.sin(progress * Math.PI)
  const rotation = new THREE.Quaternion().setFromUnitVectors(
    start.clone().normalize(), end.clone().normalize()
  )
  return start.clone().applyQuaternion(new THREE.Quaternion().slerp(rotation, progress))
    .setLength(radius + lift)
}
