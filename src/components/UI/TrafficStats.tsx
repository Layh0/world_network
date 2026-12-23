import { useTrafficStore } from '../../store/useTrafficStore'

export function TrafficStats() {
  const { httpCount, dnsCount, sshCount, attackCount, totalPackets } = useTrafficStore()

  const items = [
    { label: 'HTTP/HTTPS', value: httpCount, color: '#ffffff' },
    { label: 'DNS', value: dnsCount, color: '#aa00ff' },
    { label: 'SSH', value: sshCount, color: '#ff8800' },
    { label: 'Атаки', value: attackCount, color: '#ff2244' },
  ]

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      background: 'rgba(10, 10, 20, 0.85)',
      border: '1px solid rgba(0, 212, 255, 0.3)',
      borderRadius: '12px',
      padding: '16px',
      color: '#fff',
      backdropFilter: 'blur(10px)',
      fontFamily: 'system-ui, sans-serif',
      minWidth: '200px',
    }}>
      <div style={{ fontSize: '12px', color: '#888', marginBottom: '10px' }}>
        Всего пакетов: <span style={{ color: '#00d4ff', fontWeight: 'bold' }}>{totalPackets}</span>
      </div>
      {items.map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, display: 'inline-block' }} />
            {item.label}
          </span>
          <span style={{ fontFamily: 'monospace', color: item.color }}>{item.value}</span>
        </div>
      ))}
    </div>
  )
}