'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/services/api'
import { isValidEmail, isValidUsername, validatePassword } from '@/lib/utils'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordStrength, setPasswordStrength] = useState<{
    isValid: boolean
    errors: string[]
  } | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    setError('')

    // Validate password strength in real-time
    if (name === 'password') {
      setPasswordStrength(validatePassword(value))
    }
  }

  const validateForm = (): boolean => {
    // Check all fields are filled
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields')
      return false
    }

    // Validate username
    if (!isValidUsername(formData.username)) {
      setError('Username must be 3-50 characters (alphanumeric + underscore only)')
      return false
    }

    // Validate email
    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }

    // Validate password strength
    const passwordValidation = validatePassword(formData.password)
    if (!passwordValidation.isValid) {
      setError(`Password requirements: ${passwordValidation.errors.join(', ')}`)
      return false
    }

    // Check passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }

    // Check terms agreement
    if (!agreedToTerms) {
      setError('Please agree to Terms of Service and Privacy Policy')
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
      await api.signup(
        formData.username,
        formData.email,
        formData.password,
        formData.confirmPassword
      )
      setSuccess('Account created successfully! Redirecting to lobby...')
      // Notify Navbar of auth state change
      window.dispatchEvent(new Event('authChange'))

      setTimeout(() => {
        router.push('/lobby')
      }, 1500)
    } catch (err: any) {
      const errorMessage = err.error || err.message || 'Failed to create account. Please try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Join the Battle!</h1>
      <p className="text-dark-400 mb-8">Create an account and start competing today</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username Field */}
        <div>
          <label className="block text-sm font-semibold mb-2">Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition disabled:opacity-50"
            placeholder="awesome_coder_123"
            disabled={loading}
            autoComplete="username"
            required
          />
          <p className="text-xs text-dark-400 mt-1">3-50 characters, letters/numbers/underscore</p>
        </div>

        {/* Email Field */}
        <div>
          <label className="block text-sm font-semibold mb-2">Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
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
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition disabled:opacity-50"
            placeholder="••••••••"
            disabled={loading}
            autoComplete="new-password"
            required
          />
          {passwordStrength && (
            <div className="mt-2 text-xs space-y-1">
              {passwordStrength.errors.length > 0 ? (
                <>
                  <p className="text-red-400">⚠️ Password requirements:</p>
                  {passwordStrength.errors.map((error, idx) => (
                    <p key={idx} className="text-red-400/70">
                      • {error}
                    </p>
                  ))}
                </>
              ) : (
                <p className="text-green-400">✓ Password is strong</p>
              )}
            </div>
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="block text-sm font-semibold mb-2">Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition disabled:opacity-50"
            placeholder="••••••••"
            disabled={loading}
            autoComplete="new-password"
            required
          />
          {formData.confirmPassword &&
            (formData.password === formData.confirmPassword ? (
              <p className="text-xs text-green-400 mt-1">✓ Passwords match</p>
            ) : (
              <p className="text-xs text-red-400 mt-1">✗ Passwords do not match</p>
            ))}
        </div>

        {/* Terms Agreement */}
        <label className="flex items-start space-x-2 mb-6">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => {
              setAgreedToTerms(e.target.checked)
              setError('')
            }}
            className="w-4 h-4 rounded mt-1 cursor-pointer bg-dark-700 border border-dark-600 disabled:opacity-50"
            disabled={loading}
          />
          <span className="text-sm text-dark-400">
            I agree to the{' '}
            <a href="#" className="text-blue-400 hover:text-blue-300 transition">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-blue-400 hover:text-blue-300 transition">
              Privacy Policy
            </a>
          </span>
        </label>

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
              <span>Creating Account...</span>
            </span>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="my-6 relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-dark-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-dark-800 text-dark-400">Or sign up with</span>
        </div>
      </div>

      {/* Social Sign Up */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="Google Sign Up"
        >
          G
        </button>
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="GitHub Sign Up"
        >
          ⚫
        </button>
        <button
          type="button"
          disabled={loading}
          className="py-3 bg-dark-700 hover:bg-dark-600 disabled:opacity-50 rounded-lg font-semibold text-lg transition"
          title="Discord Sign Up"
        >
          💜
        </button>
      </div>

      {/* Sign In Link */}
      <p className="text-center text-dark-400">
        Already have an account?{' '}
        <Link href="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition">
          Sign in here
        </Link>
      </p>

      {/* Demo Info */}
      <div className="mt-6 p-3 bg-blue-900/10 border border-blue-500/20 rounded-lg text-blue-300 text-xs">
        💡 <strong>Demo Mode:</strong> Fill in the form (any valid values) to test the interface.
      </div>
    </div>
  )
}
