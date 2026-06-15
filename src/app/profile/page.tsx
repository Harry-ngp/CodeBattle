'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function ProfilePage() {
  const [editMode, setEditMode] = useState(false)
  const [profile, setProfile] = useState({
    username: 'your_username',
    email: 'user@example.com',
    bio: 'Passionate about algorithms and competitive programming',
    preferredLanguages: ['TypeScript', 'Python', 'C++'],
  })

  const stats = [
    { icon: '⚔️', label: 'Total Battles', value: '127' },
    { icon: '🏆', label: 'Battles Won', value: '76' },
    { icon: '📊', label: 'Win Rate', value: '59.8%' },
    { icon: '⭐', label: 'Current ELO', value: '1,450' },
    { icon: '🎯', label: 'Avg. Solve Time', value: '4m 32s' },
    { icon: '📈', label: 'Best Streak', value: '12 wins' },
  ]

  const recentMatches = [
    { opponent: 'code_master_99', result: 'Won', time: '2h ago', elo: '+25' },
    { opponent: 'algorithm_guru', result: 'Lost', time: '1d ago', elo: '-15' },
    { opponent: 'debug_wizard', result: 'Won', time: '2d ago', elo: '+20' },
    { opponent: 'speed_coder', result: 'Won', time: '3d ago', elo: '+18' },
    { opponent: 'logic_king', result: 'Lost', time: '4d ago', elo: '-12' },
  ]

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8 mb-12">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div className="flex items-start gap-6">
              <div className="text-8xl">👨‍💻</div>
              <div>
                <h1 className="text-4xl font-bold mb-2">{profile.username}</h1>
                <p className="text-dark-400 mb-2">{profile.email}</p>
                <p className="text-dark-300">{profile.bio}</p>
                <div className="mt-4 flex gap-2">
                  {profile.preferredLanguages.map((lang) => (
                    <span
                      key={lang}
                      className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm font-semibold"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setEditMode(!editMode)}
              className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition"
            >
              {editMode ? 'Done' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-dark-800 border border-dark-700 rounded-xl p-6">
              <div className="text-4xl mb-3">{stat.icon}</div>
              <p className="text-dark-400 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold text-primary-400">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Recent Matches */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8 mb-12">
          <h2 className="text-2xl font-bold mb-6">Recent Matches</h2>
          <div className="space-y-3">
            {recentMatches.map((match, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition"
              >
                <div>
                  <p className="font-semibold">{match.opponent}</p>
                  <p className="text-xs text-dark-400">{match.time}</p>
                </div>
                <div className="flex items-center gap-6">
                  <span
                    className={`px-4 py-2 rounded-lg font-bold ${
                      match.result === 'Won'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {match.result}
                  </span>
                  <span
                    className={`font-bold ${
                      match.elo.startsWith('+') ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {match.elo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8">
          <h2 className="text-2xl font-bold mb-6">Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: '🎯', title: 'First Victory', subtitle: 'Won your first match' },
              { icon: '🔥', title: 'Hot Streak', subtitle: 'Won 10 matches in a row' },
              { icon: '⚡', title: 'Speed Demon', subtitle: 'Solved a problem in under 2 minutes' },
              { icon: '🤖', title: 'Perfect Code', subtitle: 'AI rated your code 10/10' },
            ].map((achievement, idx) => (
              <div
                key={idx}
                className="bg-dark-700 rounded-lg p-4 text-center hover:bg-dark-600 transition"
              >
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <p className="font-bold text-sm">{achievement.title}</p>
                <p className="text-xs text-dark-400 mt-1">{achievement.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex gap-4 justify-center">
          <Link
            href="/lobby"
            className="px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-bold transition transform hover:scale-105"
          >
            Start New Battle
          </Link>
          <button className="px-8 py-4 bg-dark-700 hover:bg-dark-600 text-dark-50 rounded-lg font-bold transition">
            Download Statistics
          </button>
        </div>
      </div>
    </div>
  )
}
