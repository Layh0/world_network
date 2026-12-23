import * as THREE from 'three'

export function isVisibleFromCamera(
  point: THREE.Vector3,
  cameraPosition: THREE.Vector3,
  sphereCenter: THREE.Vector3,
  _sphereRadius: number = 1  // ← добавь подчёркивание
): boolean {
  const normal = point.clone().sub(sphereCenter).normalize()
  const toCamera = cameraPosition.clone().sub(point).normalize()
  return normal.dot(toCamera) > 0
}