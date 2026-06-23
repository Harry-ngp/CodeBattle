'use client'

import { useState } from 'react'

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">Match Results</h1>
          <p className="text-lg text-dark-300">Battle ID: #match-123456</p>
        </div>

        {/* Result Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {/* Winner Card */}
          <div className="lg:col-span-1 bg-gradient-to-br from-green-600/20 to-green-900/20 border border-green-500/30 rounded-xl p-8 text-center">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="text-3xl font-bold text-green-400 mb-2">YOU WON!</h2>
            <p className="text-dark-300 mb-4">Congratulations on your victory!</p>
            <div className="text-4xl font-bold text-green-300">+45 ELO</div>
          </div>

          {/* Your Stats */}
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-8">
            <h3 className="text-xl font-bold mb-6">Your Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Time Taken</span>
                  <span className="font-semibold">3:45</span>
                </div>
                <p className="text-xs text-dark-400">2min 15s faster than opponent</p>
              </div>
              <div className="border-t border-dark-700 pt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Code Quality</span>
                  <span className="font-semibold text-primary-400">8.5/10</span>
                </div>
              </div>
              <div className="border-t border-dark-700 pt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Test Cases Passed</span>
                  <span className="font-semibold text-green-400">50/50</span>
                </div>
              </div>
            </div>
          </div>

          {/* Opponent Stats */}
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-8">
            <h3 className="text-xl font-bold mb-6">Opponent's Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Time Taken</span>
                  <span className="font-semibold">6:00</span>
                </div>
                <p className="text-xs text-dark-400">Timeout on some tests</p>
              </div>
              <div className="border-t border-dark-700 pt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Code Quality</span>
                  <span className="font-semibold text-yellow-400">6.2/10</span>
                </div>
              </div>
              <div className="border-t border-dark-700 pt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-400">Test Cases Passed</span>
                  <span className="font-semibold text-yellow-400">42/50</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex space-x-4 border-b border-dark-700">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'complexity', label: 'Complexity Analysis' },
            { id: 'feedback', label: 'AI Feedback' },
            { id: 'code', label: 'Code Comparison' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-400'
                  : 'border-transparent text-dark-400 hover:text-dark-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-4">Battle Overview</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Duration', value: '15 minutes' },
                    { label: 'Problem Difficulty', value: 'Medium' },
                    { label: 'Category', value: 'Arrays' },
                    { label: 'Your Rank', value: '#12' },
                    { label: 'ELO Change', value: '+45' },
                    { label: 'Total Battles', value: '127' },
                  ].map((item, idx) => (
                    <div key={idx} className="bg-dark-700 p-4 rounded-lg">
                      <p className="text-dark-400 text-sm">{item.label}</p>
                      <p className="text-2xl font-bold mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complexity' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-lg mb-4">Time Complexity</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-dark-400">Your Solution</span>
                    <div className="flex-1 bg-dark-700 px-4 py-2 rounded text-primary-400 font-mono">
                      O(n)
                    </div>
                    <span className="text-green-400">✓ Optimal</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-dark-400">Opponent</span>
                    <div className="flex-1 bg-dark-700 px-4 py-2 rounded text-yellow-400 font-mono">
                      O(n²)
                    </div>
                    <span className="text-yellow-400">⚠ Good</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-dark-700 pt-6">
                <h3 className="font-bold text-lg mb-4">Space Complexity</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-dark-400">Your Solution</span>
                    <div className="flex-1 bg-dark-700 px-4 py-2 rounded text-primary-400 font-mono">
                      O(n)
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-dark-400">Opponent</span>
                    <div className="flex-1 bg-dark-700 px-4 py-2 rounded text-primary-400 font-mono">
                      O(n)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold">AI-Generated Feedback</h3>
              <div className="space-y-4">
                <div className="bg-green-900/20 border border-green-500/30 p-4 rounded-lg">
                  <p className="text-green-400 font-semibold mb-2">✓ Excellent</p>
                  <p className="text-dark-200">Your solution uses an optimal O(n) approach with a hash map, efficiently solving the problem in a single pass.</p>
                </div>
                <div className="bg-green-900/20 border border-green-500/30 p-4 rounded-lg">
                  <p className="text-green-400 font-semibold mb-2">✓ Good Practice</p>
                  <p className="text-dark-200">Good variable naming and code structure. Your code is readable and maintainable.</p>
                </div>
                <div className="bg-yellow-900/20 border border-yellow-500/30 p-4 rounded-lg">
                  <p className="text-yellow-400 font-semibold mb-2">→ Suggestion</p>
                  <p className="text-dark-200">Consider adding edge case handling for empty arrays or null values for production code.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Your Winning Solution</h3>
              <pre className="bg-dark-700 p-4 rounded overflow-x-auto text-sm text-dark-200 font-mono">
{`function twoSum(nums: number[], target: number): number[] {
    const map = new Map<number, number>();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement)!, i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
}`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
