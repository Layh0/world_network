import { useSimulationStore } from '../../store/useSimulationStore'
import { attackScenarios } from '../../data/attackScenarios'
import { Server, servers } from '../../data/servers'
import { Pause, Play, Zap, Square } from 'lucide-react'

export function ControlPanel({ onFocus }: { onFocus: (server: Server) => void }) {
  const { isPaused, togglePause, trafficSpeed, setSpeed, attackTargetId, startAttack, stopAttack } = useSimulationStore()
  return <section className="panel controls">
    <div className="speed">
      <button onClick={togglePause}>{isPaused ? <Play size={15}/> : <Pause size={15}/>}
        {isPaused ? 'Старт' : 'Пауза'}</button>
      <input aria-label="Скорость трафика" type="range" min={0.5} max={3} step={0.5}
        value={trafficSpeed} onChange={e => setSpeed(Number(e.target.value))}/>
      <b>{trafficSpeed}×</b>
    </div>
    <details open>
      <summary>Сценарии атак</summary>
      {attackScenarios.map(s => {
        const active = s.targetServerId === attackTargetId
        return <button key={s.id} className="scenario" aria-pressed={active} title={s.description}
          onClick={() => {
            if (active) return stopAttack()
            startAttack(s.targetServerId)
            onFocus(servers.find(server => server.id === s.targetServerId)!)
          }}>
          {active ? <Square size={15}/> : <Zap size={15}/>}
          <span>{active ? 'Остановить' : s.name}<small>{s.intensity * trafficSpeed} пак./с</small></span>
        </button>
      })}
    </details>
  </section>
}
