export function Footer() {
  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '12px 24px',
      background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 100%)',
      color: '#666',
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      textAlign: 'center',
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      <span>🖱️ ЛКМ — вращение | Колесо — зум | ПКМ — панорама | Клик по серверу — информация</span>
    </div>
  )
}