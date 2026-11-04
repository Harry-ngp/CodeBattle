import { useState, useCallback, useEffect, useRef } from 'react'
import { useSocket } from './useSocket'
import { api } from '@/services/api'

export interface Opponent {
  id: string
  name: string
  testsPassed: number
  totalTests: number
  status: 'Coding' | 'Running' | 'Submitted'
  linesOfCode: number
  code?: string
}

interface MatchState {
  matchId: string | null
  inviteCode: string | null
  status: 'idle' | 'joining' | 'active' | 'finished'
  timeRemaining: number
  problem: any | null
  playerCode: string
  opponents: Record<string, Opponent>
  isLoading: boolean
  winnerId: string | null
}

export function useMatch(initialMatchId: string) {
  const { socket: _socket, emit, on, off, isConnected } = useSocket()
  
  const [state, setState] = useState<MatchState>({
    matchId: initialMatchId,
    inviteCode: null,
    status: 'joining',
    timeRemaining: 900,
    problem: null,
    playerCode: '// Write your solution here\n',
    opponents: {},
    isLoading: true,
    winnerId: null,
  })

  // Timer effect
  useEffect(() => {
    if (state.status !== 'active' || state.timeRemaining <= 0) return

    const interval = setInterval(() => {
      setState((prev) => {
        const newTime = prev.timeRemaining - 1
        if (newTime <= 0) {
          return { ...prev, timeRemaining: 0, status: 'finished' }
        }
        return { ...prev, timeRemaining: newTime }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [state.status, state.timeRemaining])

  // Socket setup
  useEffect(() => {
    if (!isConnected || !initialMatchId) return

    const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
    // Join room
    emit('match:join', { matchId: initialMatchId, userId })

    // Fetch initial match details to get inviteCode
    api.getMatch(initialMatchId).then((res: any) => {
      const match = res.data || res.match || res
      if (match && match.invite_code) {
        setState(prev => ({ ...prev, inviteCode: match.invite_code }))
      }
    }).catch(console.error)

    // Listeners
    on('match:joined', (payload: any) => {
      const opponentsUpdate: Record<string, Opponent> = {}
      if (payload.opponent) {
        const { opponentId, opponentName } = payload.opponent
        opponentsUpdate[opponentId] = {
          id: opponentId,
          name: opponentName || 'Opponent',
          testsPassed: payload.opponent.testsPassed || 0,
          totalTests: payload.opponent.totalTests || 10,
          status: payload.opponent.status || 'Coding',
          linesOfCode: payload.opponent.linesOfCode || 0
        }
      }
      setState(prev => ({
        ...prev,
        status: 'active',
        isLoading: false,
        problem: payload.problem || prev.problem,
        timeRemaining: payload.timeLimit || 900,
        playerCode: payload.restoredCode || prev.playerCode,
        opponents: {
          ...prev.opponents,
          ...opponentsUpdate
        }
      }))
    })

    on('match:opponent_joined', (payload: any) => {
      const { opponentId, opponentName } = payload
      if (!opponentId) return
      setState(prev => ({
        ...prev,
        opponents: {
          ...prev.opponents,
          [opponentId]: {
            id: opponentId,
            name: opponentName || 'Opponent',
            testsPassed: 0,
            totalTests: 10,
            status: 'Coding',
            linesOfCode: 0
          }
        }
      }))
    })

    on('match:code_update', (payload: any) => {
      // payload might have opponentId or userId
      const senderId = payload.userId || payload.opponentId
      if (!senderId) return
      setState(prev => {
        if (!prev.opponents[senderId]) {
          // If we missed the join event, add them
          return {
            ...prev,
            opponents: {
              ...prev.opponents,
              [senderId]: {
                id: senderId,
                name: 'Opponent',
                testsPassed: 0,
                totalTests: 10,
                status: 'Coding',
                linesOfCode: 0,
                code: payload.code
              }
            }
          }
        }
        return {
          ...prev,
          opponents: {
            ...prev.opponents,
            [senderId]: {
              ...prev.opponents[senderId],
              code: payload.code
            }
          }
        }
      })
    })

    on('match:progress', (payload: any) => {
      const senderId = payload.userId
      if (!senderId) return
      setState(prev => {
        const existingOpponent = prev.opponents[senderId] || {
          id: senderId,
          name: 'Opponent',
          testsPassed: 0,
          totalTests: 10,
          status: 'Coding',
          linesOfCode: 0
        }
        return {
          ...prev,
          opponents: {
            ...prev.opponents,
            [senderId]: {
              ...existingOpponent,
              linesOfCode: payload.linesOfCode !== undefined ? payload.linesOfCode : existingOpponent.linesOfCode,
              status: payload.status !== undefined ? payload.status : existingOpponent.status,
              testsPassed: payload.testsPassed !== undefined ? payload.testsPassed : existingOpponent.testsPassed,
              totalTests: payload.totalTests !== undefined ? payload.totalTests : existingOpponent.totalTests,
            }
          }
        }
      })
    })

    on('match:finished', (payload: any) => {
      setState(prev => ({
        ...prev,
        status: 'finished',
        winnerId: payload.winnerId
      }))
    })

    on('error', (err: any) => {
      console.error('Socket error:', err)
      setState(prev => ({ ...prev, isLoading: false }))
    })

    return () => {
      off('match:joined')
      off('match:opponent_joined')
      off('match:code_update')
      off('match:progress')
      off('match:finished')
      off('error')
    }
  }, [isConnected, initialMatchId, emit, on, off])

  // Update code and emit via socket (debounced slightly or just emitted)
  const codeRef = useRef(state.playerCode)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const updatePlayerCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, playerCode: code }))
    codeRef.current = code

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
      emit('match:code_update', { code, language: 'typescript', matchId: initialMatchId, userId })
    }, 300)
  }, [emit, initialMatchId])

  const updateProgress = useCallback((progress: { status: 'Coding' | 'Running' | 'Submitted'; testsPassed: number; totalTests: number }) => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
    const lines = codeRef.current.split('\n').length
    emit('match:progress', {
      matchId: initialMatchId,
      userId,
      linesOfCode: lines,
      ...progress
    })
  }, [emit, initialMatchId])

  const submitMatch = useCallback(async (code: string, language: string = 'typescript') => {
    try {
      const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
      emit('match:submit', { code, language, matchId: initialMatchId, userId })
      const resp = await api.submitSolution(initialMatchId, code, language)
      return resp
    } catch (err) {
      console.error(err)
      throw err
    }
  }, [emit, initialMatchId])

  const finishMatch = useCallback(() => {
    setState((prev) => ({ ...prev, status: 'finished' }))
  }, [])

  return {
    ...state,
    updatePlayerCode,
    updateProgress,
    submitMatch,
    finishMatch,
    isConnected
  }
}
