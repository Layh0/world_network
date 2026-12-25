import { memo, useMemo } from 'react'
import * as THREE from 'three'
import { Route, trafficColors } from '../../data/routes'
import { positions } from '../../utils/networkUtils'
import { createArc } from '../../utils/geoUtils'

export const ArcLine = memo(function ArcLine({ route }: { route: Route }) {
  const curve = useMemo(() => {
    const sample = createArc(positions.get(route.from)!, positions.get(route.to)!)
    return new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => sample(i / 64)))
  }, [route])

  return (
    <mesh>
      <tubeGeometry args={[curve, 64, 0.002, 8, false]} />
      <meshBasicMaterial color={trafficColors[route.type]} transparent opacity={0.68} toneMapped={false} />
    </mesh>
  )
})
