/**
 * Format time in seconds to HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return [hours, minutes, secs]
    .map((val) => String(val).padStart(2, '0'))
    .join(':')
}

/**
 * Truncate long strings with ellipsis
 */
export function truncate(text: string, length: number): string {
  return text.length > length ? `${text.substring(0, length)}...` : text
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Calculate win rate percentage
 */
export function calculateWinRate(wins: number, total: number): number {
  return total === 0 ? 0 : Math.round((wins / total) * 100)
}

/**
 * Generate random color for avatars
 */
export function getRandomColor(): string {
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

/**
 * Debounce function for performance optimization
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout

  return function debounced(...args: Parameters<T>) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Calculate ELO rating change
 * Formula: newELO = currentELO + K * (result - expectedScore)
 * where K=32 (standard), result=1 (win) or 0 (loss)
 */
export function calculateEloChange(
  currentElo: number,
  opponentElo: number,
  didWin: boolean,
  kFactor: number = 32
): number {
  // Calculate expected score
  const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - currentElo) / 400))
  
  // Result: 1 for win, 0 for loss
  const result = didWin ? 1 : 0
  
  // Calculate ELO change
  const eloChange = kFactor * (result - expectedScore)
  
  return Math.round(eloChange)
}

/**
 * Calculate new ELO rating
 */
export function calculateNewElo(
  currentElo: number,
  opponentElo: number,
  didWin: boolean
): number {
  const change = calculateEloChange(currentElo, opponentElo, didWin)
  return Math.max(0, currentElo + change) // ELO can't go below 0
}

/**
 * Format time difference (e.g., "2h ago", "5m ago")
 */
export function formatTimeAgo(date: Date | string): string {
  const now = new Date()
  const past = new Date(date)
  const seconds = Math.floor((now.getTime() - past.getTime()) / 1000)

  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  
  return formatDate(past)
}

/**
 * Get win rate color (for UI)
 * Green >= 80%, Yellow >= 60%, Red < 60%
 */
export function getWinRateColor(winRate: number): string {
  if (winRate >= 80) return 'text-green-500'
  if (winRate >= 60) return 'text-yellow-500'
  return 'text-red-500'
}

/**
 * Get win rate badge color
 */
export function getWinRateBgColor(winRate: number): string {
  if (winRate >= 80) return 'bg-green-500/20 text-green-400'
  if (winRate >= 60) return 'bg-yellow-500/20 text-yellow-400'
  return 'bg-red-500/20 text-red-400'
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate username format (3-50 chars, alphanumeric + underscore)
 */
export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_]{3,50}$/.test(username)
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (password.length < 8) errors.push('Minimum 8 characters')
  if (!/[a-z]/.test(password)) errors.push('Lowercase letter required')
  if (!/[A-Z]/.test(password)) errors.push('Uppercase letter required')
  if (!/[0-9]/.test(password)) errors.push('Number required')

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return function throttled(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Clone object deeply (for immutability)
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * Get complexity color for display
 */
export function getComplexityColor(complexity: string): string {
  const lower = complexity.toLowerCase()
  if (lower.includes('n²') || lower.includes('n^2')) return 'text-red-500'
  if (lower.includes('n log n')) return 'text-yellow-500'
  if (lower.includes('n')) return 'text-green-500'
  if (lower.includes('1') || lower.includes('log')) return 'text-blue-500'
  return 'text-gray-500'
}
