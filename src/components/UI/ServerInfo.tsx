import { X, Crosshair, ArrowRight, ArrowLeft } from 'lucide-react'
import { Server, servers, serverTypeColors } from '../../data/servers'
import { routes } from '../../data/routes'

interface Props {
  server: Server | null
  onClose: () => void
  onFocus: (server: Server) => void
}

export function ServerInfo({ server, onClose, onFocus }: Props) {
  if (!server) return null
  const links = routes.filter(r => r.from === server.id || r.to === server.id)
  return <section className="panel info">
    <h2><i style={{color:serverTypeColors[server.type]}}/>{server.name}
      <button onClick={onClose} aria-label="Закрыть"><X size={18}/></button>
    </h2>
    <p>{server.company} · {server.type.toUpperCase()}</p>
    <p>{server.city}, {server.country}</p>
    <small>{server.lat.toFixed(4)}° · {server.lng.toFixed(4)}°</small>
    <button className="focus" onClick={() => onFocus(server)}><Crosshair size={15}/>В центр карты</button>
    <h3>Маршруты · {links.length}</h3>
    {links.map(r => {
      const out = r.from === server.id
      const peer = servers.find(s => s.id === (out ? r.to : r.from))!
      return <button key={r.id} onClick={() => onFocus(peer)}>
        {out ? <ArrowRight size={14}/> : <ArrowLeft size={14}/>}
        {peer.name}<small>{r.type.toUpperCase()} · {r.latency} мс</small>
      </button>
    })}
  </section>
}
