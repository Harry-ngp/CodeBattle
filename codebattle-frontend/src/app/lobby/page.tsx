'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/services/api'

export default function LobbyPage() {
  const router = useRouter()
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [topics, setTopics] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreatingMatch, setIsCreatingMatch] = useState(false)
  const [maxPlayers, setMaxPlayers] = useState(2)

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await api.getTopics()
        const fetchedTopics = response.data || response
        setTopics(Array.isArray(fetchedTopics) ? fetchedTopics : [])
      } catch (err: any) {
        setError(err.error || 'Failed to load topics')
      } finally {
        setIsLoading(false)
      }
    }
    fetchTopics()
  }, [])

  const handleChallenge = async (topicId: string) => {
    if (isCreatingMatch) return
    setIsCreatingMatch(true)
    try {
      // difficulty, timeLimit, language, isPrivate, maxPlayers
      const matchResp = await api.createMatch(topicId, 'Medium', 15, 'TypeScript', false, maxPlayers)
      const matchData = matchResp.data?.match || matchResp.data || matchResp
      const matchId = matchData.id || matchData._id
      router.push(`/battle/${matchId}`)
    } catch (err: any) {
      alert('Failed to create match: ' + (err.error || err.message))
    } finally {
      setIsCreatingMatch(false)
    }
  }

  const filteredTopics = topics.filter((topic) => {
    const title = topic.title || ''
    const category = topic.category || ''
    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDifficulty = !selectedDifficulty || topic.difficulty === selectedDifficulty
    return matchesSearch && matchesDifficulty
  })

  const difficultyColors: Record<string, string> = {
    Easy: 'text-green-400 bg-green-400/10',
    Medium: 'text-yellow-400 bg-yellow-400/10',
    Hard: 'text-red-400 bg-red-400/10',
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">Select a Topic</h1>
          <p className="text-xl text-dark-300">Choose a problem category and find an opponent</p>
        </div>

        {/* Search & Filter */}
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics or categories..."
              className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            {['Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                className={`px-4 py-3 rounded-lg font-semibold transition whitespace-nowrap ${
                  selectedDifficulty === diff
                    ? `${difficultyColors[diff]} border border-current`
                    : 'bg-dark-800 border border-dark-700 text-dark-300 hover:border-dark-600'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 whitespace-nowrap">
            <span className="text-dark-300 font-semibold">Max Players:</span>
            <select 
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(Number(e.target.value))}
              className="bg-transparent text-dark-50 focus:outline-none font-bold"
            >
              <option value={2} className="bg-dark-800">2 Players</option>
              <option value={3} className="bg-dark-800">3 Players</option>
              <option value={4} className="bg-dark-800">4 Players</option>
            </select>
          </div>
        </div>

        {/* Loading / Error States */}
        {isLoading && (
          <div className="text-center py-16">
            <p className="text-2xl text-dark-400">Loading topics...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-16">
            <p className="text-xl text-red-400">{error}</p>
          </div>
        )}

        {/* Topics Grid */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id || topic._id}
                className="group h-full p-6 bg-dark-800 border border-dark-700 rounded-xl hover:border-primary-500 transition transform hover:scale-105 hover:shadow-xl flex flex-col"
              >
                <div className="mb-4 flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-primary-400 transition">
                      {topic.title}
                    </h3>
                    <p className="text-dark-400 text-sm mb-3">{topic.category || 'General'}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold ${
                      difficultyColors[topic.difficulty || 'Medium'] || difficultyColors['Medium']
                    }`}
                  >
                    {topic.difficulty || 'Medium'}
                  </span>
                </div>

                <div className="space-y-3 mt-auto">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">Problems:</span>
                    <span className="text-dark-200 font-semibold">{topic.problemCount || topic.problems || 0}</span>
                  </div>

                  <div className="pt-3 border-t border-dark-700">
                    <button
                      onClick={() => handleChallenge(topic.id || topic._id)}
                      disabled={isCreatingMatch}
                      className="w-full py-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 text-white rounded-lg font-bold transition cursor-pointer"
                    >
                      {isCreatingMatch ? 'Creating Match...' : 'Challenge'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !error && filteredTopics.length === 0 && (
          <div className="text-center py-16">
            <p className="text-2xl text-dark-400">No topics found. Try adjusting your filters.</p>
          </div>
        )}

        {/* Stats */}
        <div className="mt-16 p-8 bg-dark-800 border border-dark-700 rounded-xl">
          <h3 className="text-2xl font-bold mb-6">Your Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-400 mb-2">1,250</p>
              <p className="text-dark-400">ELO Rating</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-400 mb-2">45</p>
              <p className="text-dark-400">Battles Won</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-400 mb-2">60%</p>
              <p className="text-dark-400">Win Rate</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-400 mb-2">#12</p>
              <p className="text-dark-400">Global Rank</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
