import { servers } from '../data/servers'
import { getServerOffset } from './serverUtils'
import { latLngToVector3 } from './geoUtils'

export const positions = new Map(servers.map(server => {
  const { lat, lng } = getServerOffset(server, servers)
  return [server.id, latLngToVector3(lat, lng, 1.035)]
}))
