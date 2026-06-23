'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { api } from '@/services/api'

export default function ProfilePage() {
  const [editMode, setEditMode] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [authError, setAuthError] = useState(false)

  const [bioInput, setBioInput] = useState('')
  const [langsInput, setLangsInput] = useState('')

  useEffect(() => {
    // Check if user is logged in before fetching profile
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken')
      if (!token) {
        setAuthError(true)
        setIsLoading(false)
        return
      }
    }
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    setIsLoading(true)
    setAuthError(false)
    try {
      const resp = await api.getCurrentUser()
      // Backend returns: { success: true, message: "...", data: {...} }
      // api.getCurrentUser() returns response.data, so resp = { success, message, data }
      const data = resp.data || resp
      setProfile(data)
      setBioInput(data.bio || '')
      setLangsInput(data.preferred_languages ? data.preferred_languages.join(', ') : '')
    } catch (err: any) {
      console.error('Profile fetch error:', err)
      // Check if it's an auth error (401)
      if (err.code === 'UNKNOWN_ERROR' || err.error?.includes('token') || err.error?.includes('Authorization')) {
        setAuthError(true)
      } else {
        setAuthError(true)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const preferred_languages = langsInput
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean)

      await api.updateUserProfile({ bio: bioInput, preferred_languages })
      setEditMode(false)
      await fetchProfile()
    } catch (err) {
      alert('Failed to save profile. Make sure you ran the SQL script.')
      console.error(err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditMode(false)
    setBioInput(profile?.bio || '')
    setLangsInput(profile?.preferred_languages ? profile.preferred_languages.join(', ') : '')
  }

  const stats = [
    { icon: '⚔️', label: 'Total Battles', value: '127' },
    { icon: '🏆', label: 'Battles Won', value: '76' },
    { icon: '📊', label: 'Win Rate', value: '59.8%' },
    { icon: '⭐', label: 'Current ELO', value: profile?.rating || '1000' },
    { icon: '🎯', label: 'Avg. Solve Time', value: '4m 32s' },
    { icon: '📈', label: 'Best Streak', value: '12 wins' },
  ]

  const recentMatches = [
    { opponent: 'code_master_99', result: 'Won', time: '2h ago', elo: '+25' },
    { opponent: 'algorithm_guru', result: 'Lost', time: '1d ago', elo: '-15' },
    { opponent: 'debug_wizard', result: 'Won', time: '2d ago', elo: '+20' },
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-dark-300">Loading profile...</h2>
        </div>
      </div>
    )
  }

  if (authError || !profile) {
    return (
      <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🔒</div>
          <h2 className="text-3xl font-bold text-white mb-4">Authentication Required</h2>
          <p className="text-dark-400 mb-8">
            You need to log in to view your profile. Please sign in to access your stats, match history, and settings.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-bold transition transform hover:scale-105"
            >
              🔑 Log In
            </Link>
            <Link
              href="/signup"
              className="px-8 py-3 bg-dark-700 hover:bg-dark-600 text-white rounded-lg font-bold transition border border-dark-600"
            >
              📝 Create Account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8 mb-12">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div className="flex items-start gap-6 flex-1">
              <div className="text-8xl">👨‍💻</div>
              <div className="flex-1 w-full max-w-lg">
                <h1 className="text-4xl font-bold mb-2">{profile.username}</h1>
                <p className="text-dark-400 mb-4">{profile.email}</p>

                {editMode ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-dark-300 mb-1">Bio</label>
                      <textarea
                        value={bioInput}
                        onChange={(e) => setBioInput(e.target.value)}
                        placeholder="Tell us about yourself..."
                        className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-500 min-h-[80px]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-dark-300 mb-1">Preferred Languages (comma separated)</label>
                      <input
                        type="text"
                        value={langsInput}
                        onChange={(e) => setLangsInput(e.target.value)}
                        placeholder="e.g. TypeScript, Python, Go"
                        className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-dark-300">{profile.bio || 'No bio provided.'}</p>
                    <div className="mt-4 flex gap-2 flex-wrap">
                      {(profile.preferred_languages || []).map((lang: string) => (
                        <span
                          key={lang}
                          className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm font-semibold"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {editMode ? (
                <>
                  <button
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="px-6 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg font-semibold transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition"
                >
                  Edit Profile
                </button>
              )}
            </div>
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

        {/* Action Buttons */}
        <div className="mt-12 flex gap-4 justify-center">
          <Link
            href="/lobby"
            className="px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-bold transition transform hover:scale-105"
          >
            Start New Battle
          </Link>
        </div>
      </div>
    </div>
  )
}
