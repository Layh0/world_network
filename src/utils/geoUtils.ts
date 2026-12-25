import * as THREE from 'three'

export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

export function createArc(start: THREE.Vector3, end: THREE.Vector3, height = 0.3) {
  const radius = start.length()
  const radiusDelta = end.length() - radius
  const lift = start.distanceTo(end) * height
  const direction = start.clone().normalize()
  const rotation = new THREE.Quaternion().setFromUnitVectors(direction, end.clone().normalize())
  const step = new THREE.Quaternion()

  // Packets supply their mesh position, avoiding temporary objects on each frame.
  return (t: number, target = new THREE.Vector3()) => {
    step.identity().slerp(rotation, t)
    return target.copy(direction).applyQuaternion(step)
      .multiplyScalar(radius + radiusDelta * t + lift * Math.sin(t * Math.PI))
  }
}
