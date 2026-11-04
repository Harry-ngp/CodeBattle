'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/services/api'
import { isValidEmail } from '@/lib/utils'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const validateForm = (): boolean => {
    if (!email || !password) {
      setError('Please fill in all fields')
      return false
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address')
      return false
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!validateForm()) return

    setLoading(true)

    try {
      await api.login(email, password, rememberMe)
      setSuccess('Login successful! Redirecting...')
      // Notify Navbar of auth state change
      window.dispatchEvent(new Event('authChange'))
      
      setTimeout(() => {
        router.push('/lobby')
      }, 1000)
    } catch (err: any) {
      const errorMessage = err.error || err.message || 'Login failed. Please try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
      <p className="text-dark-400 mb-8">Sign in to your account to continue battling</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Field */}
        <div>
          <label className="block text-sm font-semibold mb-2">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition disabled:opacity-50"
            placeholder="you@example.com"
            disabled={loading}
            autoComplete="email"
            required
          />
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-sm font-semibold mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition disabled:opacity-50"
            placeholder="••••••••"
            disabled={loading}
            autoComplete="current-password"
            required
          />
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex justify-between items-center">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded bg-dark-700 border border-dark-600 cursor-pointer"
              disabled={loading}
            />
            <span className="text-sm text-dark-400">Remember me for 30 days</span>
          </label>
          <a
            href="#"
            className="text-sm text-blue-400 hover:text-blue-300 transition"
            onClick={(e) => {
              e.preventDefault()
              setError('Password reset functionality coming soon!')
            }}
          >
            Forgot password?
          </a>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-400 text-sm animate-fade-in">
            ⚠️ {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg text-green-400 text-sm animate-fade-in">
            ✓ {success}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold transition transform hover:scale-105"
        >
          {loading ? (
            <span className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Signing in...</span>
            </span>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="my-6 relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-dark-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-dark-800 text-dark-400">Or continue with</span>
        </div>
      </div>

      {/* Social Login */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="Google Sign In"
        >
          G
        </button>
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="GitHub Sign In"
        >
          ⚫
        </button>
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="Discord Sign In"
        >
          💜
        </button>
      </div>

      {/* Sign Up Link */}
      <p className="text-center text-dark-400">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition">
          Sign up here
        </Link>
      </p>

      {/* Demo Info */}
      <div className="mt-6 p-3 bg-blue-900/10 border border-blue-500/20 rounded-lg text-blue-300 text-xs">
        💡 <strong>Demo Mode:</strong> Use any email and password to test the interface.
      </div>
    </div>
  )
}
