'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useMatch } from '@/hooks/useMatch'

export default function MatchPage() {
  const params = useParams()
  const router = useRouter()
  const matchId = params?.matchId as string

  const {
    status,
    timeRemaining,
    problem,
    playerCode,
    opponents,
    inviteCode,
    isLoading,
    updatePlayerCode,
    submitMatch,
    isConnected
  } = useMatch(matchId)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeOpponentId, setActiveOpponentId] = useState<string | null>(null)

  const opponentList = Object.values(opponents)

  useEffect(() => {
    if (!activeOpponentId && opponentList.length > 0) {
      setActiveOpponentId(opponentList[0].id)
    } else if (activeOpponentId && !opponents[activeOpponentId] && opponentList.length > 0) {
      setActiveOpponentId(opponentList[0].id)
    }
  }, [opponents, activeOpponentId, opponentList])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await submitMatch(playerCode, 'typescript')
      router.push(`/analytics?matchId=${matchId}`)
    } catch (err) {
      console.error(err)
      alert('Failed to submit solution')
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (status === 'finished') {
      router.push(`/analytics?matchId=${matchId}`)
    }
  }, [status, matchId, router])

  if (isLoading || !problem) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-dark-200">
          {!isConnected ? 'Connecting to Server...' : 'Joining Match...'}
        </h2>
        <p className="text-dark-400 mt-2">Waiting for opponent to connect</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      {/* Header */}
      <header className="bg-dark-900 border-b border-dark-700 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Challenge Match</h1>
            <div className="flex items-center gap-4 mt-1">
              {inviteCode && (
                <span className="text-sm bg-primary-500/20 text-primary-400 px-2 py-0.5 rounded font-bold border border-primary-500/30">
                  Invite Code: {inviteCode}
                </span>
              )}
              <p className="text-xs text-dark-400">ID: {matchId.split('-')[0]}...</p>
            </div>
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
          <h2 className="font-bold text-lg mb-4">{problem.title || 'Problem Statement'}</h2>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-sm text-dark-300">
            <div>
              <h3 className="font-semibold text-dark-50 mb-2">Description</h3>
              <p>{problem.description || 'Solve this competitive programming problem. Your code will be tested against multiple test cases.'}</p>
            </div>

            {problem.examples && problem.examples.map((ex: any, idx: number) => (
              <div key={idx}>
                <h3 className="font-semibold text-dark-50 mb-2">Example {idx + 1}</h3>
                <pre className="bg-dark-800 p-2 rounded text-xs overflow-x-auto">
{`Input: ${ex.input}
Output: ${ex.output}`}
                </pre>
              </div>
            ))}

            {problem.constraints && problem.constraints.length > 0 && (
              <div>
                <h3 className="font-semibold text-dark-50 mb-2">Constraints</h3>
                <ul className="space-y-1">
                  {problem.constraints.map((c: string, idx: number) => (
                    <li key={idx}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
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
                disabled={isSubmitting || status === 'finished'}
                className="px-3 py-1 text-sm bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded font-semibold"
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
          <textarea
            value={playerCode}
            onChange={(e) => updatePlayerCode(e.target.value)}
            disabled={isSubmitting || status === 'finished'}
            className="flex-1 bg-dark-800 text-dark-50 font-mono text-sm p-4 focus:outline-none resize-none disabled:opacity-50"
            spellCheck="false"
          />
        </div>

        {/* Right - Opponent Editor & Stats */}
        <div className="w-80 flex flex-col gap-4 overflow-hidden">
          {/* Opponent Code */}
          <div className="flex-1 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            {opponentList.length > 0 ? (
              <>
                {opponentList.length > 1 ? (
                  <div className="bg-dark-800 border-b border-dark-700 flex overflow-x-auto no-scrollbar">
                    {opponentList.map(opp => (
                      <button
                        key={opp.id}
                        onClick={() => setActiveOpponentId(opp.id)}
                        className={`px-4 py-3 font-bold text-sm whitespace-nowrap border-b-2 transition ${
                          activeOpponentId === opp.id 
                            ? 'border-primary-500 text-primary-400 bg-dark-700' 
                            : 'border-transparent text-dark-400 hover:bg-dark-700'
                        }`}
                      >
                        {opp.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="bg-dark-800 border-b border-dark-700 px-4 py-3 font-bold">
                    {opponentList[0].name}&apos;s Code
                  </div>
                )}
                <textarea
                  value={activeOpponentId ? opponents[activeOpponentId]?.code || '' : ''}
                  readOnly
                  className="flex-1 bg-dark-800 text-dark-50 font-mono text-sm p-4 focus:outline-none resize-none opacity-75"
                />
              </>
            ) : (
              <>
                <div className="bg-dark-800 border-b border-dark-700 px-4 py-3 font-bold flex justify-between">
                  <span>Opponent&apos;s Code</span>
                  <span className="text-xs text-yellow-400 self-center">Waiting...</span>
                </div>
                <textarea
                  value="// Waiting for opponents to join..."
                  readOnly
                  className="flex-1 bg-dark-800 text-dark-50 font-mono text-sm p-4 focus:outline-none resize-none opacity-50"
                />
              </>
            )}
          </div>

          {/* Chat */}
          <div className="h-40 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            <div className="bg-dark-800 border-b border-dark-700 px-4 py-2 font-bold text-sm">
              Chat
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
              <div>
                <span className="text-primary-400">System:</span> <span className="text-dark-300">Welcome to the match!</span>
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
