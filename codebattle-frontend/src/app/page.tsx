'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Home() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  const features = [
    {
      icon: '⚡',
      title: 'Real-time Battles',
      description: 'Code against other developers in real-time with live code synchronization',
    },
    {
      icon: '🤖',
      title: 'AI Analysis',
      description: 'Get AI-powered feedback on your code quality and optimization suggestions',
    },
    {
      icon: '🏆',
      title: 'Elo Rankings',
      description: 'Climb the leaderboard and earn badges as you improve your skills',
    },
    {
      icon: '💬',
      title: 'Live Chat',
      description: 'Connect with opponents through live chat during matches',
    },
    {
      icon: '📊',
      title: 'Detailed Analytics',
      description: 'Track your progress with comprehensive match statistics',
    },
    {
      icon: '🌍',
      title: 'Global Community',
      description: 'Battle developers from around the world and make new connections',
    },
  ]

  const stats = [
    { label: 'Active Players', value: '10K+' },
    { label: 'Battles Per Day', value: '5K+' },
    { label: 'Problems Solved', value: '100K+' },
    { label: 'Community Members', value: '50K+' },
  ]

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-20 sm:py-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary-400 via-primary-300 to-blue-400 bg-clip-text text-transparent">
              Code. Battle. Dominate.
            </h1>
            <p className="text-xl sm:text-2xl text-dark-300 mb-8 max-w-3xl mx-auto">
              Real-time competitive programming arena where developers test their skills against each other with AI-powered analysis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/lobby"
                className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-lg font-bold text-lg transition transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Start Your First Battle
              </Link>
              <button className="px-8 py-4 border-2 border-primary-500 text-primary-400 hover:bg-primary-500/10 rounded-lg font-bold text-lg transition">
                Watch Demo
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="bg-dark-800/50 backdrop-blur border border-dark-700 rounded-lg p-6 text-center hover:border-primary-500/50 transition"
              >
                <p className="text-3xl sm:text-4xl font-bold text-primary-400 mb-2">{stat.value}</p>
                <p className="text-dark-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-dark-300">Everything you need to become a better programmer</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                onMouseEnter={() => setHoveredCard(idx)}
                onMouseLeave={() => setHoveredCard(null)}
                className={`p-8 rounded-xl border transition transform duration-300 ${
                  hoveredCard === idx
                    ? 'bg-dark-700/50 border-primary-500 scale-105 shadow-xl'
                    : 'bg-dark-800/30 border-dark-700'
                }`}
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-dark-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-primary-600/20 to-blue-600/20 border border-primary-500/30 rounded-2xl p-12 text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Battle?</h2>
            <p className="text-xl text-dark-300 mb-8">
              Join thousands of developers competing for the top spot on the leaderboard
            </p>
            <Link
              href="/lobby"
              className="inline-block px-10 py-4 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-bold text-lg transition transform hover:scale-105"
            >
              Enter the Arena Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
