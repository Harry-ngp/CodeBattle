export type SocketEventType =
  | 'match:joined'
  | 'match:opponent_joined'
  | 'match:code_update'
  | 'match:submitted'
  | 'match:finished'
  | 'chat:message'
  | 'chat:typing'
  | 'error'

export interface SocketEventMap {
  'match:joined': {
    matchId: string
    problem: any
  }
  'match:opponent_joined': {
    opponentId: string
    opponentName: string
  }
  'match:code_update': {
    userId: string
    code: string
    language: string
  }
  'match:submitted': {
    userId: string
    status: 'accepted' | 'rejected'
    executionTime: number
  }
  'match:finished': {
    winnerId: string
    winnerCode: string
  }
  'chat:message': {
    userId: string
    username: string
    message: string
    timestamp: string
  }
  'chat:typing': {
    userId: string
    username: string
    isTyping: boolean
  }
  error: {
    message: string
    code?: string
  }
}

export interface SocketEmitMap {
  'match:join': {
    matchId: string
  }
  'match:code_update': {
    code: string
    language: string
  }
  'match:submit': {
    code: string
    language: string
  }
  'chat:message': {
    message: string
  }
  'chat:typing': {
    isTyping: boolean
  }
}
