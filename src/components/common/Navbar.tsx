'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

export function Navbar() {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith('/(auth)')

  const navLinks = [
    { href: '/lobby', label: 'Battles', icon: '⚔️' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/profile', label: 'Profile', icon: '👤' },
  ]

  return (
    <nav className="bg-dark-900 border-b border-dark-700 sticky top-0 z-40 backdrop-blur-md bg-dark-900/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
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

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <button className="hidden sm:block px-6 py-2 text-sm font-semibold text-dark-50 hover:text-primary-400 transition">
              Sign In
            </button>
            <Link
              href="/(auth)"
              className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition transform hover:scale-105"
            >
              Start Battle
            </Link>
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
