import { motion, AnimatePresence } from 'framer-motion'
import { Server, serverTypeColors } from '../../data/servers'

interface ServerInfoProps {
  server: Server | null
  onClose: () => void
}

export function ServerInfo({ server, onClose }: ServerInfoProps) {
  if (!server) return null

  const color = serverTypeColors[server.type]
  const typeLabels: Record<Server['type'], string> = {
    cdn: 'CDN',
    cloud: 'Cloud',
    dns: 'DNS',
    datacenter: 'Data Center',
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 300 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 300 }}
        transition={{ duration: 0.3 }}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          width: '320px',
          background: 'rgba(10, 10, 20, 0.9)',
          border: `1px solid ${color}`,
          borderRadius: '12px',
          padding: '20px',
          color: '#fff',
          backdropFilter: 'blur(10px)',
          boxShadow: `0 0 20px ${color}40`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', color }}>{server.name}</h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#fff',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '0 8px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#888', fontSize: '12px', marginBottom: '4px' }}>Company</div>
          <div style={{ fontSize: '14px' }}>{server.company}</div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#888', fontSize: '12px', marginBottom: '4px' }}>Type</div>
          <div style={{ 
            display: 'inline-block',
            padding: '4px 12px',
            background: `${color}20`,
            border: `1px solid ${color}`,
            borderRadius: '12px',
            fontSize: '12px',
            color,
          }}>
            {typeLabels[server.type]}
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#888', fontSize: '12px', marginBottom: '4px' }}>Location</div>
          <div style={{ fontSize: '14px' }}>{server.city}, {server.country}</div>
        </div>

        <div>
          <div style={{ color: '#888', fontSize: '12px', marginBottom: '4px' }}>Coordinates</div>
          <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#aaa' }}>
            {server.lat.toFixed(4)}°, {server.lng.toFixed(4)}°
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}