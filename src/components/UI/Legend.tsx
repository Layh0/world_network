import { serverTypeColors } from '../../data/servers'

export function Legend() {
  return <footer className="panel">
    {Object.entries(serverTypeColors).map(([type, color]) =>
      <span key={type}><i style={{color}}/>{type.toUpperCase()}</span>)}
  </footer>
}
