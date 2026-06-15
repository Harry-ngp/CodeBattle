'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function MatchPage() {
  const params = useParams()
  const router = useRouter()
  const matchId = params?.matchId as string
  const [timeRemaining, setTimeRemaining] = useState(900)
  const [playerCode, setPlayerCode] = useState('// Write your solution here\n')
  const [opponentCode, _setOpponentCode] = useState('// Opponent code...\n')
  const [playerProgress, _setPlayerProgress] = useState(30)
  const [opponentProgress, _setOpponentProgress] = useState(20)
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          handleMatchEnd()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = () => {
    setIsSubmitted(true)
    setTimeout(() => {
      router.push(`/analytics`)
    }, 2000)
  }

  const handleMatchEnd = () => {
    router.push(`/analytics`)
  }

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      {/* Header */}
      <header className="bg-dark-900 border-b border-dark-700 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Challenge Match</h1>
            <p className="text-sm text-dark-400 mt-1">Match ID: {matchId}</p>
          </div>

          <div className="flex items-center space-x-8">
            {/* Timer */}
            <div className="text-center">
              <p className="text-sm text-dark-400">Time Remaining</p>
              <p className={`text-3xl font-bold ${timeRemaining < 60 ? 'text-red-400' : 'text-primary-400'}`}>
                {formatTime(timeRemaining)}
              </p>
            </div>

            {/* Score */}
            <div className="text-center">
              <p className="text-sm text-dark-400">Your Score</p>
              <p className="text-3xl font-bold text-primary-400">0</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Left Panel - Problem */}
        <div className="w-80 bg-dark-900 rounded-lg border border-dark-700 p-4 flex flex-col overflow-hidden">
          <h2 className="font-bold text-lg mb-4">Problem Statement</h2>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-sm text-dark-300">
            <div>
              <h3 className="font-semibold text-dark-50 mb-2">Description</h3>
              <p>
                Solve this competitive programming problem. Your code will be tested against multiple test cases.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-dark-50 mb-2">Example</h3>
              <pre className="bg-dark-800 p-2 rounded text-xs overflow-x-auto">
{`Input: [1, 2, 3]
Output: 6`}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold text-dark-50 mb-2">Constraints</h3>
              <ul className="space-y-1">
                <li>• Array length: 1 to 100</li>
                <li>• Values: -1000 to 1000</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Center - Your Editor */}
        <div className="flex-1 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
          <div className="bg-dark-800 border-b border-dark-700 px-4 py-3 flex justify-between items-center">
            <h2 className="font-bold">Your Code</h2>
            <div className="space-x-2">
              <button className="px-3 py-1 text-sm bg-dark-700 hover:bg-dark-600 rounded">Run</button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitted}
                className="px-3 py-1 text-sm bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded font-semibold"
              >
                {isSubmitted ? 'Submitted!' : 'Submit'}
              </button>
            </div>
          </div>
          <textarea
            value={playerCode}
            onChange={(e) => setPlayerCode(e.target.value)}
            disabled={isSubmitted}
            className="flex-1 bg-dark-800 text-dark-50 font-mono text-sm p-4 focus:outline-none resize-none disabled:opacity-50"
            spellCheck="false"
          />
        </div>

        {/* Right - Opponent Editor & Stats */}
        <div className="w-80 flex flex-col gap-4 overflow-hidden">
          {/* Opponent Code */}
          <div className="flex-1 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            <div className="bg-dark-800 border-b border-dark-700 px-4 py-3 font-bold">
              Opponent's Code
            </div>
            <textarea
              value={opponentCode}
              readOnly
              className="flex-1 bg-dark-800 text-dark-50 font-mono text-sm p-4 focus:outline-none resize-none opacity-75"
            />
          </div>

          {/* Stats */}
          <div className="bg-dark-900 rounded-lg border border-dark-700 p-4">
            <h3 className="font-bold mb-4">Progress</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>You</span>
                  <span className="text-primary-400">{playerProgress}%</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full transition-all"
                    style={{ width: `${playerProgress}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Opponent</span>
                  <span className="text-blue-400">{opponentProgress}%</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${opponentProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="h-40 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            <div className="bg-dark-800 border-b border-dark-700 px-4 py-2 font-bold text-sm">
              Chat
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
              <div>
                <span className="text-primary-400">You:</span> <span className="text-dark-300">Let's go!</span>
              </div>
            </div>
            <input
              type="text"
              placeholder="Say something..."
              className="bg-dark-800 border-t border-dark-700 px-3 py-2 text-xs focus:outline-none"
            />
          </div>
        </div>
      </main>
    </div>
  )
}
