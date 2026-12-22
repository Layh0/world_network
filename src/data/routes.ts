export interface Route {
  id: string
  from: string      // ID сервера-отправителя
  to: string        // ID сервера-получателя
  type: 'http' | 'dns' | 'ssh'
  latency: number   // мс (для скорости анимации)
}

export const routes: Route[] = [
  // HTTP трафик (белый)
  { id: 'r1', from: 'cf-sf', to: 'aws-vir', type: 'http', latency: 50 },
  { id: 'r2', from: 'aws-ire', to: 'gcp-bel', type: 'http', latency: 20 },
  { id: 'r3', from: 'gcp-ore', to: 'cf-tok', type: 'http', latency: 120 },
  { id: 'r4', from: 'cf-lon', to: 'dc-fra', type: 'http', latency: 15 },
  { id: 'r5', from: 'aws-tok', to: 'gcp-sin', type: 'http', latency: 80 },
  
  // DNS запросы (фиолетовый)
  { id: 'r6', from: 'cf-sf', to: 'dns-cloudflare', type: 'dns', latency: 10 },
  { id: 'r7', from: 'aws-vir', to: 'dns-google', type: 'dns', latency: 15 },
  { id: 'r8', from: 'gcp-bel', to: 'dns-root', type: 'dns', latency: 25 },
  { id: 'r9', from: 'dc-mos', to: 'dns-cloudflare', type: 'dns', latency: 40 },
  
  // SSH подключения (оранжевый)
  { id: 'r10', from: 'cf-sf', to: 'aws-ire', type: 'ssh', latency: 150 },
  { id: 'r11', from: 'gcp-ore', to: 'dc-fra', type: 'ssh', latency: 180 },
  { id: 'r12', from: 'aws-sao', to: 'dc-mum', type: 'ssh', latency: 200 },
]

// Цвета для типов трафика
export const trafficColors: Record<Route['type'], string> = {
  http: '#ffffff',   // белый
  dns: '#aa00ff',    // фиолетовый
  ssh: '#ff8800',    // оранжевый
}