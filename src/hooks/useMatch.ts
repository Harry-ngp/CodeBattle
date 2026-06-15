import { useState, useCallback, useEffect } from 'react'

interface MatchState {
  matchId: string | null
  opponentId: string | null
  status: 'idle' | 'joining' | 'active' | 'finished'
  timeRemaining: number
  problem: any | null
  playerCode: string
  opponentCode: string
  isLoading: boolean
}

export function useMatch() {
  const [state, setState] = useState<MatchState>({
    matchId: null,
    opponentId: null,
    status: 'idle',
    timeRemaining: 0,
    problem: null,
    playerCode: '',
    opponentCode: '',
    isLoading: false,
  })

  const joinMatch = useCallback((matchId: string, opponentId: string) => {
    setState((prev) => ({
      ...prev,
      matchId,
      opponentId,
      status: 'joining',
      isLoading: true,
    }))
    // Simulate loading
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        status: 'active',
        isLoading: false,
        timeRemaining: 900, // 15 minutes
      }))
    }, 1000)
  }, [])

  const updatePlayerCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, playerCode: code }))
  }, [])

  const updateOpponentCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, opponentCode: code }))
  }, [])

  const finishMatch = useCallback(() => {
    setState((prev) => ({ ...prev, status: 'finished' }))
  }, [])

  // Timer effect
  useEffect(() => {
    if (state.status !== 'active' || state.timeRemaining === 0) return

    const interval = setInterval(() => {
      setState((prev) => {
        const newTime = prev.timeRemaining - 1
        if (newTime === 0) {
          return { ...prev, timeRemaining: 0, status: 'finished' }
        }
        return { ...prev, timeRemaining: newTime }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [state.status, state.timeRemaining])

  return {
    ...state,
    joinMatch,
    updatePlayerCode,
    updateOpponentCode,
    finishMatch,
  }
}
