import { Activity, RotateCcw } from 'lucide-react'
import { useTrafficStore } from '../../store/useTrafficStore'
import { trafficColors, routes } from '../../data/routes'
import { servers } from '../../data/servers'

export function TrafficStats() {
  const s = useTrafficStore()
  const series = [
    { label: 'HTTP', value: s.httpCount, color: trafficColors.http },
    { label: 'DNS', value: s.dnsCount, color: trafficColors.dns },
    { label: 'SSH', value: s.sshCount, color: trafficColors.ssh },
    { label: 'Атаки', value: s.attackCount, color: '#ff5477' },
  ]
  return <section className="panel stats">
    <h2><Activity size={17}/>Трафик
      <button aria-label="Сбросить статистику" title="Сбросить статистику" onClick={s.reset}><RotateCcw size={15}/></button>
    </h2>
    <strong>{s.totalPackets.toLocaleString('ru-RU')}</strong> пакетов
    <div className="bar">{series.map(item =>
      <div key={item.label} style={{ background: item.color, flex: item.value }}/>)}</div>
    <div className="series">{series.map(item =>
      <div key={item.label}><i style={{color:item.color}}/>{item.label}<b>{item.value}</b></div>)}</div>
    <p>{servers.length} серверов · {routes.length} маршрутов</p>
  </section>
}
