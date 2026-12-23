import { Server } from '../data/servers'

// Группирует серверы по координатам и добавляет смещение
export function getServerOffset(server: Server, allServers: Server[]): { lat: number; lng: number } {
  // Находим все серверы с такими же координатами
  const sameLocationServers = allServers.filter(
    s => Math.abs(s.lat - server.lat) < 0.01 && Math.abs(s.lng - server.lng) < 0.01
  )
  
  // Если сервер один — без смещения
  if (sameLocationServers.length === 1) {
    return { lat: server.lat, lng: server.lng }
  }
  
  // Находим индекс текущего сервера в группе
  const index = sameLocationServers.findIndex(s => s.id === server.id)
  
  // Смещение по окружности (радиус 0.5 градуса)
  const angle = (index / sameLocationServers.length) * Math.PI * 2
  const offsetRadius = 0.5
  
  return {
    lat: server.lat + Math.cos(angle) * offsetRadius,
    lng: server.lng + Math.sin(angle) * offsetRadius,
  }
}