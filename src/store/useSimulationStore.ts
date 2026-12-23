import { create } from 'zustand'

interface SimulationState {
  isPaused: boolean
  trafficSpeed: number        // множитель скорости пакетов (1 = норма)
  attackTargetId: string | null  // id сервера под атакой
  togglePause: () => void
  setSpeed: (s: number) => void
  startAttack: (serverId: string) => void
  stopAttack: () => void
}

export const useSimulationStore = create<SimulationState>((set) => ({
  isPaused: false,
  trafficSpeed: 1,
  attackTargetId: null,
  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),
  setSpeed: (trafficSpeed) => set({ trafficSpeed }),
  startAttack: (attackTargetId) => set({ attackTargetId }),
  stopAttack: () => set({ attackTargetId: null }),
}))