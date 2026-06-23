export interface Problem {
  id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: string
  examples: {
    input: string
    output: string
  }[]
  constraints: string[]
  timeLimit: number // in seconds
  memoryLimit: number // in MB
}

export type MatchStatus = 'pending' | 'active' | 'finished'

export interface Match {
  id: string
  playerId: string
  opponentId: string
  problem: Problem
  status: MatchStatus
  startTime: Date
  endTime?: Date
  playerCode: string
  opponentCode: string
  playerSubmissionTime?: number
  opponentSubmissionTime?: number
  playerPassed: boolean
  opponentPassed: boolean
  playerTimeComplexity?: string
  opponentTimeComplexity?: string
}

export interface Submission {
  id: string
  matchId: string
  userId: string
  code: string
  language: string
  submittedAt: Date
  status: 'accepted' | 'runtime_error' | 'time_limit_exceeded' | 'wrong_answer'
  executionTime: number // in ms
  memoryUsed: number // in MB
}
