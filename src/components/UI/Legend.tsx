import { serverTypeColors } from '../../data/servers'

export function Legend() {
  const serverTypes = [
    { label: 'CDN', color: serverTypeColors.cdn },
    { label: 'Cloud', color: serverTypeColors.cloud },
    { label: 'DNS', color: serverTypeColors.dns },
    { label: 'Data Center', color: serverTypeColors.datacenter },
  ]
  const trafficTypes = [
    { label: 'HTTP', color: '#ffffff' },
    { label: 'DNS', color: '#aa00ff' },
    { label: 'SSH', color: '#ff8800' },
    { label: 'Attack', color: '#ff2244' },
  ]

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      right: '20px',
      background: 'rgba(10, 10, 20, 0.85)',
      border: '1px solid rgba(0, 212, 255, 0.3)',
      borderRadius: '12px',
      padding: '16px',
      color: '#fff',
      backdropFilter: 'blur(10px)',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>Серверы</div>
      {serverTypes.map(t => (
        <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '12px' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: t.color }} />
          {t.label}
        </div>
      ))}
      <div style={{ fontSize: '12px', color: '#888', margin: '10px 0 8px' }}>Трафик</div>
      {trafficTypes.map(t => (
        <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '12px' }}>
          <span style={{ width: '14px', height: '3px', background: t.color, borderRadius: '2px' }} />
          {t.label}
        </div>
      ))}
    </div>
  )
}