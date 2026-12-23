export interface AttackScenario {
  id: string
  name: string
  description: string
  targetServerId: string
  intensity: number   // сколько пакетов в секунду
  color: string
}

export const attackScenarios: AttackScenario[] = [
  {
    id: 'ddos-1',
    name: 'DDoS на Cloudflare SFO',
    description: 'Массированный запрос-флуд на CDN-узел',
    targetServerId: 'cf-sf',
    intensity: 8,
    color: '#ff2244',
  },
  {
    id: 'ddos-2',
    name: 'DDoS на AWS us-east-1',
    description: 'Перегрузка облачного региона',
    targetServerId: 'aws-vir',
    intensity: 12,
    color: '#ff4400',
  },
  {
    id: 'ddos-3',
    name: 'DNS-амплификация',
    description: 'Отражённый трафик через DNS-серверы',
    targetServerId: 'dns-google',
    intensity: 15,
    color: '#ff00aa',
  },
]