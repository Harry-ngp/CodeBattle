'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useState, useEffect } from 'react'
import { api } from '@/services/api'

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const isAuthPage = pathname?.startsWith('/signup') || pathname?.startsWith('/login')

  const [showJoin, setShowJoin] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // Check auth state on mount and when pathname changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken')
      setIsLoggedIn(!!token)
    }
  }, [pathname])

  // Listen for custom auth events (login/logout from other components)
  useEffect(() => {
    const handleAuthChange = () => {
      const token = localStorage.getItem('authToken')
      setIsLoggedIn(!!token)
    }
    window.addEventListener('authChange', handleAuthChange)
    window.addEventListener('storage', handleAuthChange)
    return () => {
      window.removeEventListener('authChange', handleAuthChange)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [])

  const handleJoin = async () => {
    if (!inviteCode || inviteCode.length !== 6) {
      alert('Please enter a valid 6-digit code')
      return
    }
    setIsJoining(true)
    try {
      const resp = await api.joinMatchByCode(inviteCode)
      const matchData = resp.data || resp
      const matchId = matchData.id || matchData._id || matchData.match?.id
      setShowJoin(false)
      router.push(`/battle/${matchId}`)
    } catch (err: any) {
      alert('Failed to join match: ' + (err.error || err.message))
    } finally {
      setIsJoining(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userId')
    setIsLoggedIn(false)
    // Dispatch custom event so other components can react
    window.dispatchEvent(new Event('authChange'))
    router.push('/login')
  }

  const navLinks = [
    { href: '/lobby', label: 'Battles', icon: '⚔️' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    ...(isLoggedIn ? [{ href: '/profile', label: 'Profile', icon: '👤' }] : []),
  ]

  return (
    <nav className="bg-dark-900 border-b border-dark-700 sticky top-0 z-40 backdrop-blur-md bg-dark-900/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 relative">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              ⚡ CodeBattle
            </div>
          </Link>

          {/* Nav Links - Hidden on Auth Pages */}
          {!isAuthPage && (
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition ${
                    pathname === link.href
                      ? 'bg-primary-500/20 text-primary-400 font-semibold'
                      : 'text-dark-300 hover:text-dark-50 hover:bg-dark-800'
                  }`}
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            {/* Join Match (only when logged in) */}
            {isLoggedIn && !isAuthPage && (
              <>
                {showJoin ? (
                  <div className="flex items-center space-x-2 bg-dark-800 border border-dark-700 rounded-lg p-1">
                    <input
                      type="text"
                      maxLength={6}
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="6-Digit Code"
                      className="bg-transparent text-white w-28 px-2 outline-none uppercase font-bold text-center"
                    />
                    <button
                      onClick={handleJoin}
                      disabled={isJoining}
                      className="px-4 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded font-bold disabled:opacity-50"
                    >
                      {isJoining ? '...' : 'Go'}
                    </button>
                    <button
                      onClick={() => setShowJoin(false)}
                      className="px-2 text-dark-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowJoin(true)}
                    className="hidden sm:block px-6 py-2 text-sm font-semibold text-primary-400 hover:bg-primary-500/20 rounded-lg border border-primary-500/50 transition"
                  >
                    Join Match
                  </button>
                )}
              </>
            )}

            {/* Start Battle (only when logged in) */}
            {isLoggedIn && !isAuthPage && (
              <Link
                href="/lobby"
                className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition transform hover:scale-105"
              >
                Start Battle
              </Link>
            )}

            {/* Auth Buttons */}
            {!isLoggedIn && !isAuthPage && (
              <>
                <Link
                  href="/login"
                  className="px-5 py-2 text-sm font-semibold text-primary-400 hover:bg-primary-500/20 rounded-lg border border-primary-500/50 transition"
                >
                  🔑 Login
                </Link>
                <Link
                  href="/signup"
                  className="px-5 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold text-sm transition transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Logout Button (only when logged in) */}
            {isLoggedIn && !isAuthPage && (
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold text-dark-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg border border-dark-700 transition"
                title="Logout"
              >
                🚪 Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export function Footer() {
  return (
    <footer className="bg-dark-900 border-t border-dark-700 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-bold text-primary-400 mb-4">CodeBattle</h3>
            <p className="text-dark-400 text-sm">
              Real-time competitive programming platform for developers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-dark-50 mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-dark-400">
              <li><a href="#" className="hover:text-primary-400">Features</a></li>
              <li><a href="#" className="hover:text-primary-400">Pricing</a></li>
              <li><a href="#" className="hover:text-primary-400">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-dark-50 mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-dark-400">
              <li><a href="#" className="hover:text-primary-400">About</a></li>
              <li><a href="#" className="hover:text-primary-400">Blog</a></li>
              <li><a href="#" className="hover:text-primary-400">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-dark-50 mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-dark-400">
              <li><a href="#" className="hover:text-primary-400">Privacy</a></li>
              <li><a href="#" className="hover:text-primary-400">Terms</a></li>
              <li><a href="#" className="hover:text-primary-400">License</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-dark-700 pt-8 flex justify-between items-center">
          <p className="text-dark-400 text-sm">© 2026 CodeBattle. All rights reserved.</p>
          <div className="flex space-x-4 text-dark-400">
            <a href="#" className="hover:text-primary-400">Twitter</a>
            <a href="#" className="hover:text-primary-400">GitHub</a>
            <a href="#" className="hover:text-primary-400">Discord</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
