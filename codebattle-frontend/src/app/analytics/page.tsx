'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { api } from '@/services/api'

function AnalyticsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const matchId = searchParams?.get('matchId') || ''
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!matchId) {
      setError('No match ID provided')
      setLoading(false)
      return
    }

    setLoading(true)
    api.getMatchAnalytics(matchId)
      .then((res: any) => {
        const analyticsData = res.data || res
        setData(analyticsData)
        setLoading(false)
      })
      .catch((err: any) => {
        console.error('Error fetching analytics:', err)
        setError('Failed to load match results')
        setLoading(false)
      })
  }, [matchId])

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <div className="relative mb-8">
          <div className="w-20 h-20 border-4 border-dark-700 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-primary-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl animate-pulse">🤖</div>
        </div>
        <h2 className="text-2xl font-bold text-dark-200 mb-2">Analyzing Battle Logs...</h2>
        <p className="text-dark-400">AI Tutor is reviewing complexity bottlenecks</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-dark-200 mb-2">Analysis Unavailable</h2>
        <p className="text-dark-400 max-w-sm mb-6">{error || 'Could not find any match records.'}</p>
        <button 
          onClick={() => router.push('/lobby')}
          className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition"
        >
          Return to Lobby
        </button>
      </div>
    )
  }

  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
  const isWinner = data.winner === userId
  const isDraw = data.winner === null
  const isLoser = !isWinner && !isDraw

  const getEloText = () => {
    if (isWinner) return `+${data.eloDelta?.player || 25} ELO`
    if (isLoser) return `${data.eloDelta?.player !== undefined ? data.eloDelta.player : -25} ELO`
    return '+0 ELO'
  }

  const getComplexityColor = (complexity: string) => {
    if (!complexity) return 'text-dark-300'
    const lower = complexity.toLowerCase()
    if (lower.includes('n^2') || lower.includes('n2') || lower.includes('n*n')) return 'text-red-400'
    if (lower.includes('o(n)') || lower.includes('o(1)') || lower.includes('log')) return 'text-green-400'
    return 'text-yellow-400'
  }

  const getComplexityBg = (complexity: string) => {
    if (!complexity) return 'bg-dark-700 border-dark-600'
    const lower = complexity.toLowerCase()
    if (lower.includes('n^2') || lower.includes('n2') || lower.includes('n*n')) return 'bg-red-500/10 border-red-500/25'
    if (lower.includes('o(n)') || lower.includes('o(1)') || lower.includes('log')) return 'bg-green-500/10 border-green-500/25'
    return 'bg-yellow-500/10 border-yellow-500/25'
  }

  return (
    <div className="min-h-screen bg-dark-950 px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-7xl mx-auto text-dark-50">
        
        {/* Top Navbar back to lobby */}
        <div className="mb-6 flex justify-between items-center">
          <button 
            onClick={() => router.push('/lobby')}
            className="flex items-center gap-2 text-xs font-bold text-dark-400 hover:text-dark-200 transition"
          >
            ← Back to Lobby
          </button>
          <span className="text-[10px] text-dark-500 font-mono">MATCH REF: {matchId}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold flex items-center gap-3">
            <span>🤖 AI Tutor Arena Results</span>
          </h1>
          <p className="text-sm text-dark-400 mt-1.5">Interactive code review & algorithmic bottleneck analysis</p>
        </div>

        {/* Results summary panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
          {/* Verdict Card */}
          <div className={`lg:col-span-1 border rounded-2xl p-6 text-center flex flex-col items-center justify-center ${
            isWinner ? 'bg-gradient-to-br from-green-950/40 to-green-900/10 border-green-500/30' :
            isLoser ? 'bg-gradient-to-br from-red-950/40 to-red-900/10 border-red-500/30' :
            'bg-gradient-to-br from-yellow-950/40 to-yellow-900/10 border-yellow-500/30'
          }`}>
            <div className="text-5xl mb-3">{isWinner ? '🏆' : isLoser ? '💀' : '🤝'}</div>
            <h2 className={`text-2xl font-black tracking-wider mb-1 ${
              isWinner ? 'text-green-400' : isLoser ? 'text-red-400' : 'text-yellow-400'
            }`}>
              {isWinner ? 'VICTORY' : isLoser ? 'DEFEAT' : 'DRAW'}
            </h2>
            <p className="text-xs text-dark-400 mb-4">
              {isWinner ? 'Your code passed tests and outpaced the opponent!' : isLoser ? 'Review the bottlenecks below to level up.' : 'Both players matched equally in the arena.'}
            </p>
            <div className={`text-3xl font-extrabold tracking-tight ${
              isWinner ? 'text-green-300' : isLoser ? 'text-red-300' : 'text-yellow-300'
            }`}>
              {getEloText()}
            </div>
          </div>

          {/* Player stats */}
          <div className="bg-dark-900 border border-dark-700/60 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-dark-200 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-primary-500 rounded-full"></span>
              Your Analytics
            </h3>
            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-400">Submission Verdict</span>
                <span className={`font-bold px-2 py-0.5 rounded ${data.playerStatus === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {data.playerStatus.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-dark-800/80 pt-3">
                <span className="text-dark-400">Est. Time Complexity</span>
                <span className={`font-mono font-bold ${getComplexityColor(data.playerTimeComplexity)}`}>
                  {data.playerTimeComplexity}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-dark-800/80 pt-3">
                <span className="text-dark-400">Est. Space Complexity</span>
                <span className="font-mono font-bold text-dark-200">
                  {data.playerAiFeedback?.spaceComplexityEstimate || 'O(1)'}
                </span>
              </div>
            </div>
          </div>

          {/* Opponent stats */}
          <div className="bg-dark-900 border border-dark-700/60 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-dark-200 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Opponent Analytics
            </h3>
            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-400">Submission Verdict</span>
                <span className={`font-bold px-2 py-0.5 rounded ${data.opponentStatus === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {data.opponentStatus.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-dark-800/80 pt-3">
                <span className="text-dark-400">Est. Time Complexity</span>
                <span className={`font-mono font-bold ${getComplexityColor(data.opponentTimeComplexity)}`}>
                  {data.opponentTimeComplexity}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-dark-800/80 pt-3">
                <span className="text-dark-400">Est. Space Complexity</span>
                <span className="font-mono font-bold text-dark-200">
                  {data.opponentAiFeedback?.spaceComplexityEstimate || 'O(1)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="mb-6 flex overflow-x-auto no-scrollbar gap-2 border-b border-dark-800 pb-px">
          {[
            { id: 'overview', label: '📊 Match Overview' },
            { id: 'complexity', label: '⏳ Complexity Bottlenecks' },
            { id: 'feedback', label: '🤖 AI Tutor Feedback' },
            { id: 'code', label: '⚔️ Side-by-Side Comparison' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-400 bg-dark-900/30'
                  : 'border-transparent text-dark-400 hover:text-dark-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Viewport */}
        <div className="bg-dark-900 border border-dark-700/60 rounded-2xl p-6 sm:p-8">
          
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-4 text-dark-100">Match Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-dark-800 border border-dark-700/50 p-4 rounded-xl">
                    <p className="text-dark-500 text-[10px] uppercase font-bold tracking-wider">Lobby Mode</p>
                    <p className="text-xl font-bold mt-1 text-dark-200">1v1 Isolation Arena</p>
                  </div>
                  <div className="bg-dark-800 border border-dark-700/50 p-4 rounded-xl">
                    <p className="text-dark-500 text-[10px] uppercase font-bold tracking-wider">Complexity Verdict</p>
                    <p className={`text-xl font-bold mt-1 ${getComplexityColor(data.playerTimeComplexity)}`}>
                      {data.playerTimeComplexity === 'O(n^2)' ? 'Bottleneck Found ⚠️' : 'Optimal Solution ✅'}
                    </p>
                  </div>
                  <div className="bg-dark-800 border border-dark-700/50 p-4 rounded-xl">
                    <p className="text-dark-500 text-[10px] uppercase font-bold tracking-wider">ELO Rating Delta</p>
                    <p className={`text-xl font-bold mt-1 ${isWinner ? 'text-green-400' : 'text-red-400'}`}>
                      {isWinner ? '+25' : isLoser ? '-25' : '0'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complexity' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-lg mb-4 text-dark-100">Algorithmic Efficiency Breakdown</h3>
                <div className="space-y-4">
                  {/* Your card */}
                  <div className={`border rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${getComplexityBg(data.playerTimeComplexity)}`}>
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-dark-300">
                        <span className="w-1.5 h-1.5 bg-primary-500 rounded-full"></span>
                        YOUR TIME COMPLEXITY
                      </div>
                      <p className="text-xs text-dark-400 mt-1">Based on code parsing and logic flows</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xl font-black">{data.playerTimeComplexity}</span>
                      <span className={`text-xs px-2.5 py-0.5 rounded font-bold ${
                        data.playerTimeComplexity.toLowerCase().includes('n^2') ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                      }`}>
                        {data.playerTimeComplexity.toLowerCase().includes('n^2') ? '⚠️ Bottleneck' : '✓ Optimal'}
                      </span>
                    </div>
                  </div>

                  {/* Opponent card */}
                  <div className={`border rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${getComplexityBg(data.opponentTimeComplexity)}`}>
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-dark-300">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                        OPPONENT TIME COMPLEXITY
                      </div>
                      <p className="text-xs text-dark-400 mt-1">Based on opponent&apos;s submitted code</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xl font-black">{data.opponentTimeComplexity}</span>
                      <span className={`text-xs px-2.5 py-0.5 rounded font-bold ${
                        data.opponentTimeComplexity.toLowerCase().includes('n^2') ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                      }`}>
                        {data.opponentTimeComplexity.toLowerCase().includes('n^2') ? '⚠️ Bottleneck' : '✓ Optimal'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottleneck explanation */}
              {(data.playerTimeComplexity.toLowerCase().includes('n^2') || data.opponentTimeComplexity.toLowerCase().includes('n^2')) && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-4 mt-6">
                  <h4 className="text-red-400 font-bold text-sm mb-1.5 flex items-center gap-1.5">
                    ⚠️ O(N²) Quadratic Complexity Bottleneck Detected!
                  </h4>
                  <p className="text-xs text-dark-300 leading-relaxed">
                    Quadratic algorithms scale poorly with input sizes (e.g. N = 100,000 runs 10,000,000,000 steps). Try replacing nested loops with hash map caching (O(N) time, O(N) space) or sorting + two pointer strategy to reduce time to O(N log N).
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-dark-100 flex items-center gap-2">
                🤖 AI Tutor Review
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Your AI suggestions */}
                <div className="bg-dark-800 border border-dark-700/50 rounded-xl p-5 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-primary-400">Your AI Review</h4>
                  <div className="bg-dark-900 border border-dark-700/50 p-3 rounded-lg text-xs leading-relaxed text-dark-200">
                    <span className="font-bold block text-dark-300 mb-1">Summary:</span>
                    {data.playerAiFeedback?.summary || 'Your code is functional but could be optimized for time complexity.'}
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-xs text-dark-300 block">AI Suggestions:</span>
                    {(data.playerAiFeedback?.suggestions || ['Avoid nested loops if possible to reduce complexity from O(N^2) to O(N).']).map((sug: string, idx: number) => (
                      <div key={idx} className="bg-dark-900/60 p-2.5 rounded border border-dark-800 text-xs text-dark-300 flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">✦</span>
                        <span>{sug}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Opponent's AI suggestions */}
                <div className="bg-dark-800 border border-dark-700/50 rounded-xl p-5 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-blue-400">Opponent&apos;s AI Review</h4>
                  <div className="bg-dark-900 border border-dark-700/50 p-3 rounded-lg text-xs leading-relaxed text-dark-200">
                    <span className="font-bold block text-dark-300 mb-1">Summary:</span>
                    {data.opponentAiFeedback?.summary || 'The opponent code uses a standard search method.'}
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-xs text-dark-300 block">AI Suggestions:</span>
                    {(data.opponentAiFeedback?.suggestions || ['Avoid nested loops if possible to reduce complexity from O(N^2) to O(N).']).map((sug: string, idx: number) => (
                      <div key={idx} className="bg-dark-900/60 p-2.5 rounded border border-dark-800 text-xs text-dark-300 flex items-start gap-2">
                        <span className="text-blue-400 mt-0.5">✦</span>
                        <span>{sug}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-dark-100 flex items-center gap-2">
                ⚔️ Arena Code Comparison
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Your code */}
                <div className="flex flex-col bg-dark-950 border border-dark-800 rounded-xl overflow-hidden">
                  <div className="bg-dark-850 px-4 py-2 flex justify-between items-center border-b border-dark-800">
                    <span className="text-xs font-bold text-primary-400">Your Submitted Code</span>
                    <span className="text-[10px] font-mono text-dark-500 uppercase">{data.playerLanguage}</span>
                  </div>
                  <div className="p-4 overflow-x-auto max-h-[400px]">
                    <pre className="font-mono text-xs text-dark-200 whitespace-pre leading-relaxed">
                      <code>{data.playerCode || '// No code submitted'}</code>
                    </pre>
                  </div>
                </div>

                {/* Opponent's code */}
                <div className="flex flex-col bg-dark-950 border border-dark-800 rounded-xl overflow-hidden">
                  <div className="bg-dark-850 px-4 py-2 flex justify-between items-center border-b border-dark-800">
                    <span className="text-xs font-bold text-blue-400">Opponent&apos;s Submitted Code</span>
                    <span className="text-[10px] font-mono text-dark-500 uppercase">{data.opponentLanguage}</span>
                  </div>
                  <div className="p-4 overflow-x-auto max-h-[400px]">
                    <pre className="font-mono text-xs text-dark-200 whitespace-pre leading-relaxed">
                      <code>{data.opponentCode || '// No code submitted'}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <div className="relative mb-8">
          <div className="w-20 h-20 border-4 border-dark-700 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-primary-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
        </div>
        <h2 className="text-2xl font-bold text-dark-200">Loading Page Components...</h2>
      </div>
    }>
      <AnalyticsContent />
    </Suspense>
  )
}
