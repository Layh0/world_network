export interface Server {
  id: string
  name: string
  company: string
  type: 'cdn' | 'cloud' | 'dns' | 'datacenter'
  lat: number
  lng: number
  city: string
  country: string
}

export const servers: Server[] = [
  // Cloudflare CDN
  { id: 'cf-sf', name: 'Cloudflare SFO', company: 'Cloudflare', type: 'cdn', lat: 37.7749, lng: -122.4194, city: 'San Francisco', country: 'USA' },
  { id: 'cf-lon', name: 'Cloudflare LON', company: 'Cloudflare', type: 'cdn', lat: 51.5074, lng: -0.1278, city: 'London', country: 'UK' },
  { id: 'cf-tok', name: 'Cloudflare TYO', company: 'Cloudflare', type: 'cdn', lat: 35.6762, lng: 139.6503, city: 'Tokyo', country: 'Japan' },
  { id: 'cf-syd', name: 'Cloudflare SYD', company: 'Cloudflare', type: 'cdn', lat: -33.8688, lng: 151.2093, city: 'Sydney', country: 'Australia' },
  
  // AWS
  { id: 'aws-ire', name: 'AWS eu-west-1', company: 'Amazon', type: 'cloud', lat: 53.3498, lng: -6.2603, city: 'Dublin', country: 'Ireland' },
  { id: 'aws-vir', name: 'AWS us-east-1', company: 'Amazon', type: 'cloud', lat: 39.0438, lng: -77.4874, city: 'Ashburn', country: 'USA' },
  { id: 'aws-tok', name: 'AWS ap-northeast-1', company: 'Amazon', type: 'cloud', lat: 35.6895, lng: 139.6917, city: 'Tokyo', country: 'Japan' },
  { id: 'aws-sao', name: 'AWS sa-east-1', company: 'Amazon', type: 'cloud', lat: -23.5505, lng: -46.6333, city: 'São Paulo', country: 'Brazil' },
  
  // Google Cloud
  { id: 'gcp-bel', name: 'Google europe-west1', company: 'Google', type: 'cloud', lat: 50.8503, lng: 4.3517, city: 'Brussels', country: 'Belgium' },
  { id: 'gcp-ore', name: 'Google us-west1', company: 'Google', type: 'cloud', lat: 45.5017, lng: -122.6750, city: 'Portland', country: 'USA' },
  { id: 'gcp-sin', name: 'Google asia-southeast1', company: 'Google', type: 'cloud', lat: 1.3521, lng: 103.8198, city: 'Singapore', country: 'Singapore' },
  
  // DNS
  { id: 'dns-root', name: 'Root DNS K', company: 'ICANN', type: 'dns', lat: 34.0522, lng: -118.2437, city: 'Los Angeles', country: 'USA' },
  { id: 'dns-cloudflare', name: '1.1.1.1', company: 'Cloudflare', type: 'dns', lat: 37.7749, lng: -122.4194, city: 'San Francisco', country: 'USA' },
  { id: 'dns-google', name: '8.8.8.8', company: 'Google', type: 'dns', lat: 37.4056, lng: -122.0775, city: 'Mountain View', country: 'USA' },
  
  // Datacenters
  { id: 'dc-fra', name: 'Equinix FR5', company: 'Equinix', type: 'datacenter', lat: 50.1109, lng: 8.6821, city: 'Frankfurt', country: 'Germany' },
  { id: 'dc-sin', name: 'DigitalOcean SGP1', company: 'DigitalOcean', type: 'datacenter', lat: 1.2838, lng: 103.8591, city: 'Singapore', country: 'Singapore' },
  { id: 'dc-mos', name: 'DataPro Moscow', company: 'DataPro', type: 'datacenter', lat: 55.7558, lng: 37.6173, city: 'Moscow', country: 'Russia' },
  { id: 'dc-mum', name: 'Yotta Mumbai', company: 'Yotta', type: 'datacenter', lat: 19.0760, lng: 72.8777, city: 'Mumbai', country: 'India' },
]

// Цвета для типов серверов
export const serverTypeColors: Record<Server['type'], string> = {
  cdn: '#00d4ff',        // голубой
  cloud: '#00ff88',      // зелёный
  dns: '#ffaa00',        // оранжевый
  datacenter: '#ff00aa', // розовый
}