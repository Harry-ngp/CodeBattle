'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function LeaderboardPage() {
  const [timeRange, setTimeRange] = useState('all-time')

  const leaderboard = [
    { rank: 1, username: 'code_master_99', elo: 2850, wins: 245, winRate: 92, avatar: '👨‍💻' },
    { rank: 2, username: 'algorithm_guru', elo: 2720, wins: 198, winRate: 88, avatar: '👩‍💻' },
    { rank: 3, username: 'debug_wizard', elo: 2650, wins: 180, winRate: 85, avatar: '🧙‍♂️' },
    { rank: 4, username: 'speed_coder', elo: 2580, wins: 165, winRate: 82, avatar: '⚡' },
    { rank: 5, username: 'logic_king', elo: 2450, wins: 152, winRate: 78, avatar: '👑' },
    { rank: 6, username: 'data_ninja', elo: 2380, wins: 141, winRate: 75, avatar: '🥷' },
    { rank: 7, username: 'patch_legend', elo: 2290, wins: 128, winRate: 72, avatar: '🔧' },
    { rank: 8, username: 'loop_master', elo: 2150, wins: 115, winRate: 68, avatar: '🔄' },
    { rank: 9, username: 'array_slayer', elo: 2050, wins: 102, winRate: 64, avatar: '⚔️' },
    { rank: 10, username: 'your_username', elo: 1250, wins: 45, winRate: 60, avatar: '😊', isYou: true },
  ]

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return rank
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">Global Leaderboard</h1>
          <p className="text-xl text-dark-300">Top developers competing for glory</p>
        </div>

        {/* Time Range Filter */}
        <div className="mb-8 flex gap-2">
          {[
            { value: 'weekly', label: 'This Week' },
            { value: 'monthly', label: 'This Month' },
            { value: 'all-time', label: 'All Time' },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setTimeRange(item.value)}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                timeRange === item.value
                  ? 'bg-primary-500 text-white'
                  : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Leaderboard Table */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-dark-700 border-b border-dark-600">
                  <th className="px-6 py-4 text-left text-dark-300 font-semibold">Rank</th>
                  <th className="px-6 py-4 text-left text-dark-300 font-semibold">Player</th>
                  <th className="px-6 py-4 text-right text-dark-300 font-semibold">ELO Rating</th>
                  <th className="px-6 py-4 text-right text-dark-300 font-semibold">Wins</th>
                  <th className="px-6 py-4 text-right text-dark-300 font-semibold">Win Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700">
                {leaderboard.map((player, idx) => (
                  <tr
                    key={idx}
                    className={`transition ${
                      player.isYou
                        ? 'bg-primary-500/10 hover:bg-primary-500/20'
                        : 'hover:bg-dark-700'
                    }`}
                  >
                    <td className="px-6 py-4 font-bold text-lg">
                      <span className="mr-2">{getRankBadge(player.rank)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{player.avatar}</span>
                        <div>
                          <p
                            className={`font-semibold ${
                              player.isYou ? 'text-primary-400' : 'text-dark-50'
                            }`}
                          >
                            {player.username}
                            {player.isYou && ' (You)'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-lg font-bold text-primary-400">{player.elo}</span>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">{player.wins}</td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                          player.winRate >= 80
                            ? 'bg-green-500/20 text-green-400'
                            : player.winRate >= 60
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {player.winRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Your Stats */}
        <div className="mt-12 p-8 bg-gradient-to-r from-primary-600/20 to-blue-600/20 border border-primary-500/30 rounded-xl">
          <h2 className="text-2xl font-bold mb-6">Your Performance</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-dark-400 mb-2">Current Rank</p>
              <p className="text-4xl font-bold text-primary-400">#10</p>
            </div>
            <div>
              <p className="text-dark-400 mb-2">Current ELO</p>
              <p className="text-4xl font-bold text-primary-400">1,250</p>
            </div>
            <div>
              <p className="text-dark-400 mb-2">Wins</p>
              <p className="text-4xl font-bold text-primary-400">45</p>
            </div>
            <div>
              <p className="text-dark-400 mb-2">Win Rate</p>
              <p className="text-4xl font-bold text-primary-400">60%</p>
            </div>
          </div>
          <Link
            href="/lobby"
            className="mt-6 inline-block px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-bold transition"
          >
            Battle to Climb the Ranks
          </Link>
        </div>
      </div>
    </div>
  )
}
