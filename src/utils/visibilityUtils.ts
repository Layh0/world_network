import type { Vector3 } from 'three'

export function isVisibleFromCamera(point: Vector3, camera: Vector3, center: Vector3): boolean {
  // Only the sign of the dot product matters, so no normalization is needed.
  return (point.x - center.x) * (camera.x - point.x)
    + (point.y - center.y) * (camera.y - point.y)
    + (point.z - center.z) * (camera.z - point.z) > 0
}
