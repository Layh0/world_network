import { useSimulationStore } from '../../store/useSimulationStore'
import { attackScenarios } from '../../data/attackScenarios'
import { useTrafficStore } from '../../store/useTrafficStore'
import { Pause, Play, Zap, RotateCcw, Gauge } from 'lucide-react'

export function ControlPanel() {
  const { isPaused, togglePause, trafficSpeed, setSpeed, attackTargetId, startAttack, stopAttack } = useSimulationStore()
  const reset = useTrafficStore(s => s.reset)

  const activeScenario = attackScenarios.find(s => s.targetServerId === attackTargetId)

  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '20px',
      width: '280px',
      background: 'rgba(10, 10, 20, 0.85)',
      border: '1px solid rgba(0, 212, 255, 0.3)',
      borderRadius: '12px',
      padding: '18px',
      color: '#fff',
      backdropFilter: 'blur(10px)',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <h3 style={{ margin: '0 0 14px', fontSize: '15px', color: '#00d4ff', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Gauge size={16} /> Панель управления
      </h3>

      {/* Пауза / Скорость */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <button
          onClick={togglePause}
          style={{
            flex: 1, padding: '8px', background: isPaused ? '#00ff88' : '#333',
            border: 'none', borderRadius: '6px', color: isPaused ? '#000' : '#fff',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          }}
        >
          {isPaused ? <Play size={14} /> : <Pause size={14} />}
          {isPaused ? 'Старт' : 'Пауза'}
        </button>
        <button
          onClick={reset}
          style={{
            padding: '8px 12px', background: '#333', border: 'none', borderRadius: '6px',
            color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Скорость */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ fontSize: '12px', color: '#888' }}>Скорость трафика: {trafficSpeed}x</label>
        <input
          type="range" min={0.5} max={3} step={0.5} value={trafficSpeed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#00d4ff' }}
        />
      </div>

      {/* Атаки */}
      <div>
        <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>Симуляция атак</div>
        {attackScenarios.map(scenario => (
          <button
            key={scenario.id}
            onClick={() => attackTargetId === scenario.targetServerId ? stopAttack() : startAttack(scenario.targetServerId)}
            style={{
              width: '100%', padding: '10px', marginBottom: '6px',
              background: attackTargetId === scenario.targetServerId ? '#ff2244' : 'rgba(255,34,68,0.1)',
              border: `1px solid ${attackTargetId === scenario.targetServerId ? '#ff2244' : 'rgba(255,34,68,0.4)'}`,
              borderRadius: '6px', color: '#fff', cursor: 'pointer', textAlign: 'left',
              display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px',
            }}
          >
            <Zap size={14} color={attackTargetId === scenario.targetServerId ? '#fff' : '#ff2244'} />
            <div>
              <div style={{ fontWeight: 'bold' }}>{scenario.name}</div>
              <div style={{ fontSize: '10px', opacity: 0.7 }}>{scenario.description}</div>
            </div>
          </button>
        ))}
        {activeScenario && (
          <div style={{ marginTop: '10px', padding: '8px', background: 'rgba(255,34,68,0.15)', borderRadius: '6px', fontSize: '11px', color: '#ff8899' }}>
            ⚠️ Атака активна: {activeScenario.intensity} пакетов/сек на цель
          </div>
        )}
      </div>
    </div>
  )
}