import { Server } from '../data/servers'

// Разносит серверы в одной локации по кругу
export function getServerOffset(server: Server, allServers: Server[]): { lat: number; lng: number } {
  const sameLocationServers = allServers.filter(
    s => Math.abs(s.lat - server.lat) < 1.0 && Math.abs(s.lng - server.lng) < 1.0
  )

  if (sameLocationServers.length === 1) {
    return { lat: server.lat, lng: server.lng }
  }

  const index = sameLocationServers.findIndex(s => s.id === server.id)
  const total = sameLocationServers.length

  // Угол для распределения по кругу
  const angle = (index / total) * Math.PI * 2
  // Радиус смещения в градусах — увеличен, чтобы точки не сливались
  const offsetRadius = 3.5

  return {
    lat: server.lat + Math.sin(angle) * offsetRadius,
    lng: server.lng + Math.cos(angle) * offsetRadius,
  }
}