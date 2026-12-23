import { useMemo } from 'react'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { servers } from '../../data/servers'
import { latLngToVector3, getArcPoint } from '../../utils/geoUtils'

interface ArcLineProps {
  route: Route
}

export function ArcLine({ route }: ArcLineProps) {
  const fromServer = servers.find(s => s.id === route.from)
  const toServer = servers.find(s => s.id === route.to)
  
  if (!fromServer || !toServer) return null

  const color = trafficColors[route.type]
  
  const points = useMemo(() => {
    const start = latLngToVector3(fromServer.lat, fromServer.lng, 1.05)
    const end = latLngToVector3(toServer.lat, toServer.lng, 1.05)
    
    const curvePoints: THREE.Vector3[] = []
    const segments = 64
    
    for (let i = 0; i <= segments; i++) {
      const progress = i / segments
      curvePoints.push(getArcPoint(start, end, progress, 0.3))
    }
    
    return curvePoints
  }, [fromServer, toServer])

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, 64, 0.003, 8, false)
  }, [points])

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.4}
        depthTest={true}   // ← не просвечивает сквозь Землю
        depthWrite={true}
      />
    </mesh>
  )
}