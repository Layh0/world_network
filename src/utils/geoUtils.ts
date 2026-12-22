import * as THREE from 'three'

export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  
  return new THREE.Vector3(x, y, z)
}

// Расчёт точки на дуге между двумя точками (для анимации пакета)
export function getArcPoint(
  start: THREE.Vector3,
  end: THREE.Vector3,
  progress: number,  // 0 to 1
  height: number = 0.3  // высота дуги
): THREE.Vector3 {
  // Линейная интерполяция
  const point = new THREE.Vector3().lerpVectors(start, end, progress)
  
  // Добавляем высоту (чем ближе к середине, тем выше)
  const midPoint = new THREE.Vector3().lerpVectors(start, end, 0.5)
  const distance = start.distanceTo(end)
  const arcHeight = distance * height
  
  // Нормализуем midPoint и умножаем на высоту
  const normalizedMid = midPoint.normalize()
  const offset = normalizedMid.multiplyScalar(arcHeight * Math.sin(progress * Math.PI))
  
  return point.add(offset)
}