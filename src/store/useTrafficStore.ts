import { create } from 'zustand'

interface TrafficState {
  httpCount: number
  dnsCount: number
  sshCount: number
  attackCount: number
  totalPackets: number
  addPacket: (type: 'http' | 'dns' | 'ssh' | 'attack') => void
  reset: () => void
}

export const useTrafficStore = create<TrafficState>((set) => ({
  httpCount: 0,
  dnsCount: 0,
  sshCount: 0,
  attackCount: 0,
  totalPackets: 0,
  addPacket: (type) =>
    set((s) => ({
      httpCount: type === 'http' ? s.httpCount + 1 : s.httpCount,
      dnsCount: type === 'dns' ? s.dnsCount + 1 : s.dnsCount,
      sshCount: type === 'ssh' ? s.sshCount + 1 : s.sshCount,
      attackCount: type === 'attack' ? s.attackCount + 1 : s.attackCount,
      totalPackets: s.totalPackets + 1,
    })),
  reset: () => set({ httpCount: 0, dnsCount: 0, sshCount: 0, attackCount: 0, totalPackets: 0 }),
}))