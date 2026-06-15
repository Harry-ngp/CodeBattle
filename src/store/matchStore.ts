import { create } from 'zustand'

interface MatchStoreState {
  matchId: string | null
  opponentId: string | null
  status: 'idle' | 'joining' | 'active' | 'finished'
  playerCode: string
  opponentCode: string
  timeRemaining: number
  problem: any | null
  
  setMatchId: (id: string) => void
  setOpponentId: (id: string) => void
  setStatus: (status: 'idle' | 'joining' | 'active' | 'finished') => void
  updatePlayerCode: (code: string) => void
  updateOpponentCode: (code: string) => void
  setTimeRemaining: (time: number) => void
  setProblem: (problem: any) => void
  reset: () => void
}

export const useMatchStore = create<MatchStoreState>((set) => ({
  matchId: null,
  opponentId: null,
  status: 'idle',
  playerCode: '',
  opponentCode: '',
  timeRemaining: 0,
  problem: null,
  
  setMatchId: (id: string) => set({ matchId: id }),
  setOpponentId: (id: string) => set({ opponentId: id }),
  setStatus: (status) => set({ status }),
  updatePlayerCode: (code: string) => set({ playerCode: code }),
  updateOpponentCode: (code: string) => set({ opponentCode: code }),
  setTimeRemaining: (time: number) => set({ timeRemaining: time }),
  setProblem: (problem: any) => set({ problem }),
  
  reset: () => set({
    matchId: null,
    opponentId: null,
    status: 'idle',
    playerCode: '',
    opponentCode: '',
    timeRemaining: 0,
    problem: null,
  }),
}))
