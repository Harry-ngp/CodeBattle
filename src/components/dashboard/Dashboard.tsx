import React from 'react'

interface DashboardProps {
  playerName: string
  opponentName: string
  playerProgress: number
  opponentProgress: number
  playerElo: number
  opponentElo: number
}

export function Dashboard({
  playerName,
  opponentName,
  playerProgress,
  opponentProgress,
  playerElo,
  opponentElo,
}: DashboardProps) {
  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
      <div className="grid grid-cols-2 gap-8">
        {/* Player Stats */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-primary-400">{playerName}</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-dark-300">Progress</span>
                <span className="text-dark-200">{playerProgress}%</span>
              </div>
              <div className="w-full bg-dark-700 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `${playerProgress}%` }}
                ></div>
              </div>
            </div>
            <div className="pt-2">
              <p className="text-sm text-dark-400">ELO Rating</p>
              <p className="text-2xl font-bold text-primary-400">{playerElo}</p>
            </div>
          </div>
        </div>

        {/* Opponent Stats */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-blue-400">{opponentName}</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-dark-300">Progress</span>
                <span className="text-dark-200">{opponentProgress}%</span>
              </div>
              <div className="w-full bg-dark-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${opponentProgress}%` }}
                ></div>
              </div>
            </div>
            <div className="pt-2">
              <p className="text-sm text-dark-400">ELO Rating</p>
              <p className="text-2xl font-bold text-blue-400">{opponentElo}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
