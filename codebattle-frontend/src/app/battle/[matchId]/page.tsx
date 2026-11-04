'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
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
    updateProgress,
    submitMatch,
    isConnected
  } = useMatch(matchId)

  const opponentList = Object.values(opponents)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [countdownStarted, setCountdownStarted] = useState(false)
  const [playerTestsPassed, setPlayerTestsPassed] = useState<number | null>(null)
  const [playerStatus, setPlayerStatus] = useState<'Coding' | 'Running' | 'Submitted'>('Coding')

  useEffect(() => {
    if (status === 'active' && opponentList.length > 0 && !countdownStarted) {
      setCountdownStarted(true)
      setCountdown(3)
    }
  }, [status, opponentList, countdownStarted])

  useEffect(() => {
    if (countdown === null) return

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => {
        setCountdown(null)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])
  const [activeOpponentId, setActiveOpponentId] = useState<string | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState('javascript')
  const [showOutput, setShowOutput] = useState(false)
  const [output, setOutput] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const [inviteCopied, setInviteCopied] = useState(false)
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string; time: string; isSystem?: boolean }[]>([
    { sender: 'System', text: 'Welcome to the match! Good luck! 🎯', time: 'now', isSystem: true },
  ])
  const [chatInput, setChatInput] = useState('')
  const [problemTab, setProblemTab] = useState<'description' | 'examples' | 'hints'>('description')
  const [fontSize, setFontSize] = useState(14)
  const [lineCount, setLineCount] = useState(1)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)

  const languages = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨' },
    { value: 'python', label: 'Python', icon: '🐍' },
    { value: 'typescript', label: 'TypeScript', icon: '🔷' },
    { value: 'java', label: 'Java', icon: '☕' },
    { value: 'cpp', label: 'C++', icon: '⚙️' },
  ]

  useEffect(() => {
    if (!activeOpponentId && opponentList.length > 0) {
      setActiveOpponentId(opponentList[0].id)
    } else if (activeOpponentId && !opponents[activeOpponentId] && opponentList.length > 0) {
      setActiveOpponentId(opponentList[0].id)
    }
  }, [opponents, activeOpponentId, opponentList])

  // Count lines in editor
  useEffect(() => {
    setLineCount(playerCode.split('\n').length)
  }, [playerCode])

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getTimerColor = () => {
    if (timeRemaining < 60) return 'text-red-400 animate-pulse'
    if (timeRemaining < 180) return 'text-orange-400'
    if (timeRemaining < 300) return 'text-yellow-400'
    return 'text-primary-400'
  }

  const getTimerBg = () => {
    if (timeRemaining < 60) return 'bg-red-500/10 border-red-500/30'
    if (timeRemaining < 180) return 'bg-orange-500/10 border-orange-500/30'
    return 'bg-dark-800 border-dark-700'
  }

  const getTimeProgress = () => {
    return Math.max(0, (timeRemaining / 900) * 100)
  }

  const handleRun = async () => {
    setIsRunning(true)
    setShowOutput(true)
    setOutput({ type: 'info', text: '⏳ Running your code...' })
    setPlayerStatus('Running')
    updateProgress({ status: 'Running', testsPassed: playerTestsPassed || 0, totalTests: 10 })
    
    // Simulate code execution (in real app, calls Piston via backend)
    setTimeout(() => {
      try {
        const passed = Math.floor(Math.random() * 5) + 5 // 5 to 10 tests passed
        setPlayerTestsPassed(passed)
        setPlayerStatus('Coding')
        updateProgress({ status: 'Coding', testsPassed: passed, totalTests: 10 })

        setOutput({
          type: 'success',
          text: `✅ Code executed successfully\n\n> Test Cases: ${passed}/10 passed\n\n⏱ Execution time: ~0.02s\n📦 Memory used: ~2.1 MB`
        })
      } catch {
        setOutput({ type: 'error', text: '❌ Runtime Error: Check your code' })
        setPlayerStatus('Coding')
        updateProgress({ status: 'Coding', testsPassed: playerTestsPassed || 0, totalTests: 10 })
      }
      setIsRunning(false)
    }, 1500)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setShowOutput(true)
    setOutput({ type: 'info', text: '📤 Submitting your solution...' })
    setPlayerStatus('Submitted')
    updateProgress({ status: 'Submitted', testsPassed: 10, totalTests: 10 })
    try {
      await submitMatch(playerCode, selectedLanguage)
      setOutput({ type: 'success', text: '✅ Solution submitted successfully! Redirecting to results...' })
      setTimeout(() => {
        router.push(`/analytics?matchId=${matchId}`)
      }, 1500)
    } catch (err) {
      console.error(err)
      setOutput({ type: 'error', text: '❌ Failed to submit solution. Please try again.' })
      setPlayerStatus('Coding')
      updateProgress({ status: 'Coding', testsPassed: playerTestsPassed || 0, totalTests: 10 })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyInvite = () => {
    if (inviteCode) {
      navigator.clipboard.writeText(inviteCode)
      setInviteCopied(true)
      setTimeout(() => setInviteCopied(false), 2000)
    }
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(playerCode)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  const handleResetCode = () => {
    const templates: Record<string, string> = {
      javascript: '// Write your solution here\nfunction solution(input) {\n  // Your code here\n  \n  return result;\n}\n',
      python: '# Write your solution here\ndef solution(input):\n    # Your code here\n    \n    return result\n',
      typescript: '// Write your solution here\nfunction solution(input: any): any {\n  // Your code here\n  \n  return result;\n}\n',
      java: '// Write your solution here\npublic class Solution {\n    public static Object solve(Object input) {\n        // Your code here\n        \n        return null;\n    }\n}\n',
      cpp: '// Write your solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Your code here\n    \n    return 0;\n}\n',
    }
    updatePlayerCode(templates[selectedLanguage] || templates.javascript)
  }

  const handleSendChat = () => {
    if (!chatInput.trim()) return
    const now = new Date()
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    setChatMessages(prev => [...prev, { sender: 'You', text: chatInput.trim(), time: timeStr }])
    setChatInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Tab inserts 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault()
      const target = e.target as HTMLTextAreaElement
      const start = target.selectionStart
      const end = target.selectionEnd
      const newCode = playerCode.substring(0, start) + '  ' + playerCode.substring(end)
      updatePlayerCode(newCode)
      // Restore cursor position
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2
      }, 0)
    }
  }

  useEffect(() => {
    if (status === 'finished') {
      router.push(`/analytics?matchId=${matchId}`)
    }
  }, [status, matchId, router])

  // Loading state with animated spinner
  if (isLoading || !problem) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <div className="relative mb-8">
          <div className="w-20 h-20 border-4 border-dark-700 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-primary-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl">⚡</div>
        </div>
        <h2 className="text-2xl font-bold text-dark-200 mb-2">
          {!isConnected ? 'Connecting to Server...' : 'Joining Match...'}
        </h2>
        <p className="text-dark-400 mb-6">Waiting for opponent to connect</p>
        
        {inviteCode && (
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 text-center max-w-sm">
            <p className="text-dark-400 text-sm mb-3">Share this code with your opponent:</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-bold text-primary-400 tracking-[0.3em] font-mono">{inviteCode}</span>
              <button
                onClick={handleCopyInvite}
                className="px-3 py-1.5 bg-primary-500/20 text-primary-400 rounded-lg text-sm font-semibold hover:bg-primary-500/30 transition border border-primary-500/30"
              >
                {inviteCopied ? '✓ Copied' : '📋 Copy'}
              </button>
            </div>
          </div>
        )}

        {/* Connection status */}
        <div className="mt-6 flex items-center gap-2 text-sm">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
          <span className="text-dark-400">{isConnected ? 'Connected to server' : 'Reconnecting...'}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-dark-950 flex flex-col">
      {countdown !== null && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-dark-950/95 backdrop-blur-md transition-all duration-500">
          <div className="text-center animate-pulse">
            <p className="text-dark-400 uppercase tracking-widest text-sm mb-4">Match starts in</p>
            <div className="text-8xl font-extrabold text-primary-400 font-mono scale-110 transition-transform duration-300 drop-shadow-[0_0_35px_rgba(244,63,94,0.5)]">
              {countdown === 0 ? 'GO!' : countdown}
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <header className="bg-dark-900 border-b border-dark-700 px-4 py-3">
        <div className="max-w-full mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                ⚔️ {problem.title || 'Challenge Match'}
                {problem.difficulty && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    problem.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                    problem.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                  </span>
                )}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                {inviteCode && (
                  <button
                    onClick={handleCopyInvite}
                    className="text-xs bg-primary-500/20 text-primary-400 px-2.5 py-0.5 rounded font-bold border border-primary-500/30 hover:bg-primary-500/30 transition flex items-center gap-1.5"
                  >
                    🔗 {inviteCode}
                    <span className="text-[10px] opacity-70">{inviteCopied ? '✓' : '📋'}</span>
                  </button>
                )}
                {/* Connection status dot */}
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400 animate-pulse'}`}></div>
                  <span className="text-[10px] text-dark-400">{isConnected ? 'Live' : 'Reconnecting'}</span>
                </div>
                <span className="text-[10px] text-dark-500">ID: {matchId.split('-')[0]}...</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Players Count */}
            <div className="text-center hidden sm:block">
              <p className="text-[10px] text-dark-400 uppercase tracking-wider">Players</p>
              <p className="text-lg font-bold text-dark-200">
                <span className="text-primary-400">{1 + opponentList.length}</span>
                <span className="text-dark-500 text-sm"> / 2</span>
              </p>
            </div>

            {/* Timer */}
            <div className={`text-center px-4 py-2 rounded-lg border transition-colors ${getTimerBg()}`}>
              <p className="text-[10px] text-dark-400 uppercase tracking-wider">Time Left</p>
              <p className={`text-2xl font-bold font-mono ${getTimerColor()}`}>
                {formatTime(timeRemaining)}
              </p>
              {/* Mini progress bar */}
              <div className="w-full bg-dark-700 rounded-full h-0.5 mt-1">
                <div
                  className={`h-0.5 rounded-full transition-all duration-1000 ${
                    timeRemaining < 60 ? 'bg-red-500' : timeRemaining < 300 ? 'bg-yellow-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${getTimeProgress()}%` }}
                ></div>
              </div>
            </div>

            {/* Score */}
            <div className="text-center">
              <p className="text-[10px] text-dark-400 uppercase tracking-wider">Score</p>
              <p className="text-2xl font-bold text-primary-400">0</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex gap-3 p-3 overflow-hidden" style={{ height: 'calc(100vh - 80px)' }}>
        {/* Left Panel - Problem */}
        <div className="w-80 bg-dark-900 rounded-lg border border-dark-700 flex flex-col overflow-hidden">
          {/* Problem Tabs */}
          <div className="bg-dark-800 border-b border-dark-700 flex">
            {(['description', 'examples', 'hints'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setProblemTab(tab)}
                className={`flex-1 px-3 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                  problemTab === tab
                    ? 'border-primary-500 text-primary-400 bg-dark-700/50'
                    : 'border-transparent text-dark-400 hover:text-dark-200 hover:bg-dark-700/30'
                }`}
              >
                {tab === 'description' ? '📝 Desc' : tab === 'examples' ? '💡 Examples' : '🔑 Hints'}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm text-dark-300">
            {problemTab === 'description' && (
              <>
                <div>
                  <h3 className="font-semibold text-dark-50 mb-2 flex items-center gap-2">
                    Description
                    {problem.difficulty && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        problem.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                        problem.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {problem.difficulty}
                      </span>
                    )}
                  </h3>
                  <p className="leading-relaxed">{problem.description || 'Solve this competitive programming problem. Your code will be tested against multiple test cases.'}</p>
                </div>

                {problem.constraints && problem.constraints.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-dark-50 mb-2">Constraints</h3>
                    <ul className="space-y-1 bg-dark-800 p-3 rounded-lg border border-dark-700">
                      {problem.constraints.map((c: string, idx: number) => (
                        <li key={idx} className="text-xs flex items-start gap-2">
                          <span className="text-primary-400 mt-0.5">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {problem.tags && problem.tags.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-dark-50 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {problem.tags.map((tag: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-dark-700 text-dark-300 rounded text-xs border border-dark-600">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {problemTab === 'examples' && (
              <>
                {problem.examples && problem.examples.length > 0 ? (
                  problem.examples.map((ex: any, idx: number) => (
                    <div key={idx} className="bg-dark-800 border border-dark-700 rounded-lg overflow-hidden">
                      <div className="bg-dark-700/50 px-3 py-1.5 border-b border-dark-700 text-xs font-bold text-dark-200">
                        Example {idx + 1}
                      </div>
                      <div className="p-3 space-y-2">
                        <div>
                          <span className="text-[10px] uppercase text-dark-400 font-bold">Input</span>
                          <pre className="bg-dark-900 p-2 rounded text-xs mt-1 overflow-x-auto text-green-400">{ex.input}</pre>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase text-dark-400 font-bold">Output</span>
                          <pre className="bg-dark-900 p-2 rounded text-xs mt-1 overflow-x-auto text-primary-400">{ex.output}</pre>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-dark-500">
                    <p className="text-3xl mb-2">📋</p>
                    <p className="text-sm">No examples available for this problem.</p>
                  </div>
                )}
              </>
            )}

            {problemTab === 'hints' && (
              <div className="space-y-3">
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <p className="text-yellow-400 text-xs font-bold mb-2">💡 Hint 1</p>
                  <p className="text-dark-300 text-sm">Think about what data structure would help you find elements quickly.</p>
                </div>
                <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-4 opacity-60">
                  <p className="text-yellow-400/60 text-xs font-bold mb-2">🔒 Hint 2</p>
                  <p className="text-dark-500 text-sm">Submit at least one attempt to unlock this hint.</p>
                </div>
                <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-4 opacity-40">
                  <p className="text-yellow-400/40 text-xs font-bold mb-2">🔒 Hint 3 - Solution Approach</p>
                  <p className="text-dark-600 text-sm">Submit 3 attempts to unlock the solution approach.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center - Code Editor */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          {/* Editor */}
          <div className={`flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden ${showOutput ? 'flex-[3]' : 'flex-1'}`}>
            {/* Editor toolbar */}
            <div className="bg-dark-800 border-b border-dark-700 px-4 py-2 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="font-bold text-sm">Your Code</h2>
                {/* Language selector */}
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="bg-dark-700 border border-dark-600 text-dark-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-primary-500 cursor-pointer"
                >
                  {languages.map(lang => (
                    <option key={lang.value} value={lang.value} className="bg-dark-800">
                      {lang.icon} {lang.label}
                    </option>
                  ))}
                </select>
                {/* Font size */}
                <div className="flex items-center gap-1 text-dark-400">
                  <button onClick={() => setFontSize(s => Math.max(10, s - 1))} className="hover:text-dark-200 text-xs px-1">A-</button>
                  <span className="text-[10px] text-dark-500">{fontSize}px</span>
                  <button onClick={() => setFontSize(s => Math.min(24, s + 1))} className="hover:text-dark-200 text-xs px-1">A+</button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-dark-500 mr-2">{lineCount} lines</span>
                <button
                  onClick={handleCopyCode}
                  className="px-2 py-1 text-xs bg-dark-700 hover:bg-dark-600 rounded text-dark-300 transition"
                  title="Copy code"
                >
                  {codeCopied ? '✓' : '📋'}
                </button>
                <button
                  onClick={handleResetCode}
                  className="px-2 py-1 text-xs bg-dark-700 hover:bg-dark-600 rounded text-dark-300 transition"
                  title="Reset code"
                >
                  🔄
                </button>
                <button
                  onClick={handleRun}
                  disabled={isRunning}
                  className="px-3 py-1 text-xs bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded font-semibold transition flex items-center gap-1"
                >
                  {isRunning ? (
                    <><div className="w-3 h-3 border-2 border-dark-300 border-t-transparent rounded-full animate-spin"></div> Running</>
                  ) : (
                    <>▶ Run</>
                  )}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || status === 'finished'}
                  className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded font-bold transition flex items-center gap-1"
                >
                  {isSubmitting ? (
                    <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Submitting</>
                  ) : (
                    <>🚀 Submit</>
                  )}
                </button>
              </div>
            </div>

            {/* Code editor with line numbers */}
            <div className="flex-1 flex overflow-hidden">
              {/* Line numbers */}
              <div className="bg-dark-800/50 text-dark-500 text-right px-2 pt-4 pb-4 select-none overflow-hidden border-r border-dark-700/50" style={{ fontSize: `${fontSize}px`, lineHeight: '1.5' }}>
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i + 1} className="px-1">{i + 1}</div>
                ))}
              </div>
              {/* Editor */}
              <textarea
                ref={editorRef}
                value={playerCode}
                onChange={(e) => updatePlayerCode(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSubmitting || status === 'finished'}
                className="flex-1 bg-dark-800 text-dark-50 font-mono p-4 focus:outline-none resize-none disabled:opacity-50 leading-relaxed"
                style={{ fontSize: `${fontSize}px`, lineHeight: '1.5', tabSize: 2 }}
                spellCheck="false"
              />
            </div>
          </div>

          {/* Output Panel */}
          {showOutput && (
            <div className="flex-[1] bg-dark-900 rounded-lg border border-dark-700 flex flex-col overflow-hidden animate-slide-in">
              <div className="bg-dark-800 border-b border-dark-700 px-4 py-2 flex justify-between items-center">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  📟 Console Output
                  {isRunning && <div className="w-3 h-3 border-2 border-primary-400 border-t-transparent rounded-full animate-spin"></div>}
                </h3>
                <button
                  onClick={() => { setShowOutput(false); setOutput(null) }}
                  className="text-dark-400 hover:text-dark-200 text-sm px-2"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
                {output ? (
                  <pre className={`whitespace-pre-wrap ${
                    output.type === 'success' ? 'text-green-400' :
                    output.type === 'error' ? 'text-red-400' :
                    'text-dark-300'
                  }`}>
                    {output.text}
                  </pre>
                ) : (
                  <p className="text-dark-500">Run your code to see output here...</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Opponent & Chat */}
        <div className="w-80 flex flex-col gap-3 overflow-hidden">
          {/* Opponent Dashboard */}
          <div className="flex-1 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            {opponentList.length > 0 ? (
              <>
                {opponentList.length > 1 ? (
                  <div className="bg-dark-800 border-b border-dark-700 flex overflow-x-auto no-scrollbar">
                    {opponentList.map(opp => (
                      <button
                        key={opp.id}
                        onClick={() => setActiveOpponentId(opp.id)}
                        className={`px-4 py-2.5 font-bold text-xs whitespace-nowrap border-b-2 transition ${
                          activeOpponentId === opp.id
                            ? 'border-blue-500 text-blue-400 bg-dark-700'
                            : 'border-transparent text-dark-400 hover:bg-dark-700'
                        }`}
                      >
                        {opp.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="bg-dark-800 border-b border-dark-700 px-4 py-2.5 font-bold text-sm flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      {opponentList[0].name}&apos;s Dashboard
                    </span>
                    <span className="text-[10px] text-dark-500 font-normal">Live</span>
                  </div>
                )}
                {activeOpponentId && opponents[activeOpponentId] && (() => {
                  const opp = opponents[activeOpponentId];
                  const testPercentage = opp.totalTests > 0 ? (opp.testsPassed / opp.totalTests) * 100 : 0;
                  
                  return (
                    <div className="flex-1 p-4 flex flex-col gap-4 bg-dark-900 overflow-y-auto">
                      {/* Status Card */}
                      <div className="bg-dark-800/60 border border-dark-700/50 rounded-xl p-3.5 flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <div className="absolute top-1 right-2 text-[9px] text-dark-500 font-mono">
                          ID: {opp.id.slice(0, 4)}
                        </div>
                        <div className="text-3xl mb-1">
                          {opp.status === 'Submitted' ? '🚀' : opp.status === 'Running' ? '⏳' : '💻'}
                        </div>
                        <h4 className="font-bold text-dark-200 text-sm">{opp.name}</h4>
                        <div className={`mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                          opp.status === 'Submitted' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                          opp.status === 'Running' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400 animate-pulse' :
                          'bg-blue-500/10 border-blue-500/20 text-blue-400'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${
                            opp.status === 'Submitted' ? 'bg-green-400' :
                            opp.status === 'Running' ? 'bg-yellow-400 animate-ping' :
                            'bg-blue-400'
                          }`}></span>
                          {opp.status === 'Running' ? 'Running Tests' : opp.status}
                        </div>
                      </div>

                      {/* Test Cases Progress */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-dark-400">Test Cases Passed</span>
                          <span className={`${opp.testsPassed === opp.totalTests ? 'text-green-400' : 'text-primary-400'}`}>
                            {opp.testsPassed} / {opp.totalTests}
                          </span>
                        </div>
                        <div className="w-full bg-dark-800 border border-dark-700 rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              opp.testsPassed === opp.totalTests ? 'bg-green-500' : 'bg-primary-500'
                            }`}
                            style={{ width: `${testPercentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Metrics grid */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-dark-850/40 border border-dark-800 rounded-lg p-2.5 text-center">
                          <p className="text-[9px] text-dark-500 font-bold uppercase tracking-wider">Lines of Code</p>
                          <p className="text-sm font-bold text-dark-200 mt-0.5">{opp.linesOfCode}</p>
                        </div>
                        <div className="bg-dark-850/40 border border-dark-800 rounded-lg p-2.5 text-center">
                          <p className="text-[9px] text-dark-500 font-bold uppercase tracking-wider">Language</p>
                          <p className="text-sm font-bold text-dark-200 mt-0.5">TypeScript</p>
                        </div>
                      </div>

                      {/* Activity Feed */}
                      <div className="flex-1 flex flex-col min-h-[80px]">
                        <h5 className="text-[9px] font-bold text-dark-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                          <span className="w-1 h-1 bg-primary-400 rounded-full animate-ping"></span>
                          Activity Log
                        </h5>
                        <div className="flex-1 bg-dark-850/30 border border-dark-800 rounded-lg p-2 font-mono text-[9px] text-dark-400 space-y-1.5 overflow-y-auto max-h-[110px]">
                          <div>[Arena] Opponent joined.</div>
                          {opp.linesOfCode > 0 && (
                            <div>[Code] Edited code ({opp.linesOfCode} lines).</div>
                          )}
                          {opp.testsPassed > 0 && (
                            <div className="text-green-400">[Test] Executed tests: {opp.testsPassed}/{opp.totalTests} passed.</div>
                          )}
                          {opp.status === 'Submitted' && (
                            <div className="text-green-400 font-bold">[Submit] Code submitted! 🚀</div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                <div className="bg-dark-800 border-b border-dark-700 px-4 py-2.5 font-bold text-sm flex justify-between items-center">
                  <span>Opponent&apos;s Status</span>
                  <span className="flex items-center gap-1.5 text-xs text-yellow-400 font-normal">
                    <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse"></div>
                    Waiting...
                  </span>
                </div>
                <div className="flex-1 bg-dark-800 flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-4xl mb-3 animate-bounce">👤</div>
                  <p className="text-dark-400 text-sm mb-1">Waiting for opponent</p>
                  <p className="text-dark-500 text-xs">Share your invite code to start!</p>
                  {inviteCode && (
                    <button
                      onClick={handleCopyInvite}
                      className="mt-3 px-4 py-1.5 bg-primary-500/20 text-primary-400 rounded-lg text-xs font-bold border border-primary-500/30 hover:bg-primary-500/30 transition"
                    >
                      📋 Copy Code: {inviteCode}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Progress Section */}
          <div className="bg-dark-900 rounded-lg border border-dark-700 p-3">
            <h3 className="font-bold text-xs mb-3 text-dark-300 uppercase tracking-wider">Match Progress</h3>
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-primary-400 font-semibold">You ({playerStatus})</span>
                  <span className="text-dark-400">{lineCount} lines</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-1.5">
                  <div className="bg-primary-500 h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, lineCount * 5)}%` }}></div>
                </div>
              </div>
              {opponentList.map(opp => (
                <div key={opp.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-blue-400 font-semibold">{opp.name} ({opp.status})</span>
                    <span className="text-dark-400">{opp.linesOfCode} lines</span>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, opp.linesOfCode * 5)}%` }}></div>
                  </div>
                </div>
              ))}
              {opponentList.length === 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-dark-500 font-semibold">Opponent</span>
                    <span className="text-dark-600">—</span>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-1.5"></div>
                </div>
              )}
            </div>
          </div>

          {/* Chat */}
          <div className="h-48 flex flex-col bg-dark-900 rounded-lg border border-dark-700 overflow-hidden">
            <div className="bg-dark-800 border-b border-dark-700 px-3 py-2 font-bold text-xs flex justify-between items-center">
              <span className="flex items-center gap-1.5">💬 Chat</span>
              <span className="text-[10px] text-dark-500 font-normal">{chatMessages.length} messages</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className="text-xs animate-fade-in">
                  <div className="flex items-baseline gap-1.5">
                    <span className={`font-bold ${msg.isSystem ? 'text-yellow-400' : msg.sender === 'You' ? 'text-primary-400' : 'text-blue-400'}`}>
                      {msg.sender}:
                    </span>
                    <span className="text-dark-300">{msg.text}</span>
                  </div>
                  <span className="text-[9px] text-dark-600 ml-1">{msg.time}</span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="border-t border-dark-700 flex">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Type a message..."
                className="flex-1 bg-dark-800 px-3 py-2 text-xs focus:outline-none"
              />
              <button
                onClick={handleSendChat}
                disabled={!chatInput.trim()}
                className="px-3 text-xs text-primary-400 hover:bg-dark-700 disabled:opacity-30 font-bold transition"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
