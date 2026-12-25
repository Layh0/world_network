import { useMemo } from 'react'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { positions } from '../../utils/networkUtils'
import { getArcPoint } from '../../utils/geoUtils'

interface ArcLineProps {
  route: Route
}

export function ArcLine({ route }: ArcLineProps) {
  const color = trafficColors[route.type]
  const points = useMemo(() => {
    const start = positions.get(route.from)!
    const end = positions.get(route.to)!
    const curvePoints: THREE.Vector3[] = []
    const segments = 64
    
    for (let i = 0; i <= segments; i++) {
      const progress = i / segments
      curvePoints.push(getArcPoint(start, end, progress, 0.3))
    }
    
    return curvePoints
  }, [route])

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, 64, 0.002, 8, false)
  }, [points])

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.68} toneMapped={false}
        depthTest={true}   // ← не просвечивает сквозь Землю
        depthWrite={true}
      />
    </mesh>
  )
}
