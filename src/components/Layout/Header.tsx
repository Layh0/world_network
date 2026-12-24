export function Header() {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      padding: '16px 24px',
      background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, transparent 100%)',
      color: '#fff',
      fontFamily: 'system-ui, sans-serif',
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00d4ff 0%, #00ff88 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
        }}>
          🌐
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
            World Network Simulator
          </h1>
          <p style={{ margin: 0, fontSize: '11px', color: '#888', letterSpacing: '1px', textTransform: 'uppercase' }}>
            Global Internet Traffic Visualization
          </p>
        </div>
      </div>
    </div>
  )
}