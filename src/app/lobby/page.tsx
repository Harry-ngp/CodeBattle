'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function LobbyPage() {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const topics = [
    { id: 1, title: 'Two Sum', difficulty: 'Easy', problems: 15, category: 'Arrays' },
    { id: 2, title: 'Linked Lists', difficulty: 'Medium', problems: 22, category: 'Data Structures' },
    { id: 3, title: 'Dynamic Programming', difficulty: 'Hard', problems: 18, category: 'Algorithms' },
    { id: 4, title: 'Binary Trees', difficulty: 'Medium', problems: 25, category: 'Trees' },
    { id: 5, title: 'Graph Traversal', difficulty: 'Hard', problems: 20, category: 'Graphs' },
    { id: 6, title: 'String Matching', difficulty: 'Easy', problems: 12, category: 'Strings' },
    { id: 7, title: 'Sorting Algorithms', difficulty: 'Medium', problems: 16, category: 'Algorithms' },
    { id: 8, title: 'System Design', difficulty: 'Hard', problems: 10, category: 'Advanced' },
  ]

  const filteredTopics = topics.filter((topic) => {
    const matchesSearch =
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.category.toLowerCase().includes(searchQuery.toLowerCase())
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
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics or categories..."
              className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
            />
          </div>
          <div className="flex gap-2">
            {['Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                className={`px-4 py-3 rounded-lg font-semibold transition ${
                  selectedDifficulty === diff
                    ? `${difficultyColors[diff]} border border-current`
                    : 'bg-dark-800 border border-dark-700 text-dark-300 hover:border-dark-600'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTopics.map((topic) => (
            <Link
              key={topic.id}
              href={`/battle/match-${topic.id}`}
              className="group"
            >
              <div className="h-full p-6 bg-dark-800 border border-dark-700 rounded-xl hover:border-primary-500 transition transform hover:scale-105 hover:shadow-xl cursor-pointer">
                <div className="mb-4 flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-primary-400 transition">
                      {topic.title}
                    </h3>
                    <p className="text-dark-400 text-sm mb-3">{topic.category}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold ${
                      difficultyColors[topic.difficulty]
                    }`}
                  >
                    {topic.difficulty}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">Problems:</span>
                    <span className="text-dark-200 font-semibold">{topic.problems}</span>
                  </div>

                  <div className="pt-3 border-t border-dark-700">
                    <button className="w-full py-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-lg font-bold transition">
                      Challenge
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredTopics.length === 0 && (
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
