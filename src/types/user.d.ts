export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  eloRating: number
  matchesPlayed: number
  matchesWon: number
  joinedAt: Date
}

export interface UserProfile extends User {
  bio?: string
  preferredLanguages: string[]
  statistics: {
    totalTime: number
    avgSolveTime: number
    winRate: number
  }
}
