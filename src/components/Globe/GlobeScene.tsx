import { Crosshair, Globe2, Search, X } from 'lucide-react'
import { ServerInfo } from '../UI/ServerInfo'
import { ControlPanel } from '../UI/ControlPanel'
import { TrafficStats } from '../UI/TrafficStats'
import { Legend } from '../UI/Legend'
import { Server, servers, serverTypeColors } from '../../data/servers'
import { useSimulationStore } from '../../store/useSimulationStore'
import { lazy, Suspense, useState, useEffect, useCallback } from 'react'

const GlobeCanvas = lazy(() => import('./GlobeCanvas'))

export function GlobeScene() {
  const [view, setView] = useState<{ server: Server | null }>({ server: null })
  const [selected, select] = useState<Server | null>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(false)
  const paused = useSimulationStore(s => s.isPaused)
  const results = servers.filter(s => [s.name, s.company, s.city, s.country, s.type]
    .some(field => field.toLowerCase().includes(query.trim().toLowerCase())))
  const focus = useCallback((server: Server | null) => {
    document.querySelector("main")?.scrollTo({ top: 0 })
    select(server)
    setView({ server })
    setSearch(false)
    setQuery('')
  }, [])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSearch(false)
        select(null)
        setQuery('')
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  return <main>
    <div className="scene">
      <Suspense fallback={<div className="loading" role="status">Загрузка глобуса…</div>}>
        <GlobeCanvas view={view} selected={selected} select={select} focus={focus} />
      </Suspense>
    </div>
    <header>
      <Globe2 className="logo" size={28} />
      <strong>World Network</strong>
      <span className="status" style={{ color: paused ? '#ffc871' : undefined }}>
        <i />{paused ? 'Пауза' : 'Симуляция'}
      </span>
      <div className="search" onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setSearch(false)
      }}>
        <Search size={16} />
        <input aria-label="Поиск сервера" placeholder="Сервер, город или страна"
          value={query} onClick={() => setSearch(true)} onFocus={() => setSearch(true)}
          onChange={e => { setQuery(e.target.value); setSearch(true) }}
          onKeyDown={e => { if (e.key === 'Enter' && results.length) focus(results[0]) }} />
        {query && <button aria-label="Очистить" onClick={() => setQuery('')}><X size={15}/></button>}
        {search && <div className="results panel">
          {results.map(s => <button key={s.id} onClick={() => focus(s)}>
            <i style={{ color: serverTypeColors[s.type] }}/>{s.name}<small>{s.city}</small>
          </button>)}
          {!results.length && <p>Серверы не найдены</p>}
        </div>}
      </div>
      <button title="Вернуть общий вид" aria-label="Вернуть общий вид" onClick={() => focus(null)}>
        <Crosshair size={19}/>
      </button>
    </header>
    <aside><TrafficStats/><ControlPanel onFocus={focus}/></aside>
    <ServerInfo server={selected} onClose={() => select(null)} onFocus={focus} />
    <Legend/>
  </main>
}
