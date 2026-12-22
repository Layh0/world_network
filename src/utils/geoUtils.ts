import * as THREE from 'three'

// Конвертация lat/lng в 3D-позицию на сфере
export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  
  return new THREE.Vector3(x, y, z)
}

// Конвертация 3D-позиции в lat/lng
export function vector3ToLatLng(position: THREE.Vector3): { lat: number; lng: number } {
  const radius = position.length()
  const lat = 90 - Math.acos(position.y / radius) * (180 / Math.PI)
  const lng = ((270 + Math.atan2(position.x, position.z) * (180 / Math.PI)) % 360) - 180
  
  return { lat, lng }
}