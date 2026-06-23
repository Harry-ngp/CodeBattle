import axios, { AxiosInstance, AxiosError } from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface ErrorResponse {
  error: string
  code: string
  details?: Record<string, string>
}

class API {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor: Add auth token
    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
      return config
    })

    // Response interceptor: Handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true
          try {
            const refreshToken = localStorage.getItem('refreshToken')
            if (refreshToken) {
              const response = await this.client.post('/auth/refresh', { refreshToken })
              const { token } = response.data
              localStorage.setItem('authToken', token)
              originalRequest.headers.Authorization = `Bearer ${token}`
              return this.client(originalRequest)
            }
          } catch (refreshError) {
            localStorage.removeItem('authToken')
            localStorage.removeItem('refreshToken')
            localStorage.removeItem('userId')
            window.dispatchEvent(new Event('authChange'))
            window.location.href = '/login'
          }
        }
        return Promise.reject(error)
      }
    )
  }

  private handleError(error: unknown): ErrorResponse {
    if (axios.isAxiosError(error) && error.response?.data) {
      return error.response.data
    }
    return {
      error: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
    }
  }

  // ============ AUTH ENDPOINTS ============

  async signup(username: string, email: string, password: string, confirmPassword: string) {
    try {
      const response = await this.client.post('/auth/signup', {
        username,
        email,
        password,
        confirmPassword,
      })
      const { token, refreshToken, user } = response.data.data
      localStorage.setItem('authToken', token)
      localStorage.setItem('refreshToken', refreshToken)
      localStorage.setItem('userId', user.id)
      return response.data.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async login(email: string, password: string, rememberMe: boolean = false) {
    try {
      const response = await this.client.post('/auth/login', {
        email,
        password,
        rememberMe,
      })
      const { token, refreshToken, user } = response.data.data
      localStorage.setItem('authToken', token)
      localStorage.setItem('refreshToken', refreshToken)
      localStorage.setItem('userId', user.id)
      return response.data.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) throw new Error('No refresh token')
      const response = await this.client.post('/auth/refresh', { refreshToken })
      localStorage.setItem('authToken', response.data.token)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getCurrentUser() {
    try {
      const response = await this.client.get('/auth/me')
      // Backend returns { success, message, data } via sendSuccess
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // ============ USER ENDPOINTS ============

  async getUserProfile(userId: string) {
    try {
      const response = await this.client.get(`/users/${userId}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async updateUserProfile(data: {
    bio?: string
    preferred_languages?: string[]
    avatar?: string
  }) {
    try {
      const response = await this.client.put('/users/profile', data)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // ============ TOPIC ENDPOINTS ============

  async getTopics(
    difficulty?: string,
    category?: string,
    search?: string,
    limit: number = 20,
    offset: number = 0
  ) {
    try {
      const params = new URLSearchParams()
      if (difficulty) params.append('difficulty', difficulty)
      if (category) params.append('category', category)
      if (search) params.append('search', search)
      params.append('limit', limit.toString())
      params.append('offset', offset.toString())

      const response = await this.client.get(`/topics?${params.toString()}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getTopic(topicId: string) {
    try {
      const response = await this.client.get(`/topics/${topicId}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // ============ MATCH ENDPOINTS ============

  async createMatch(topicId: string, difficulty: string, timeLimit: number = 15, language: string = 'TypeScript', isPrivate: boolean = false, maxPlayers: number = 2) {
    try {
      const response = await this.client.post('/matches/create', {
        topicId,
        difficulty,
        timeLimit,
        language,
        isPrivate,
        maxPlayers,
      })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async joinMatchByCode(inviteCode: string) {
    try {
      const response = await this.client.post('/matches/join/code', { inviteCode })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getMatch(matchId: string) {
    try {
      const response = await this.client.get(`/matches/${matchId}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async submitSolution(matchId: string, code: string, language: string) {
    try {
      const response = await this.client.post(`/matches/${matchId}/submit`, {
        code,
        language,
      })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getMatchAnalytics(matchId: string) {
    try {
      const response = await this.client.get(`/matches/${matchId}/analytics`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getMatchHistory(limit: number = 20, offset: number = 0, status?: string) {
    try {
      const params = new URLSearchParams()
      params.append('limit', limit.toString())
      params.append('offset', offset.toString())
      if (status) params.append('status', status)

      const response = await this.client.get(`/matches/history?${params.toString()}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // ============ LEADERBOARD ENDPOINTS ============

  async getLeaderboard(timeRange: string = 'all', limit: number = 100, offset: number = 0) {
    try {
      const params = new URLSearchParams()
      params.append('timeRange', timeRange)
      params.append('limit', limit.toString())
      params.append('offset', offset.toString())

      const response = await this.client.get(`/leaderboard?${params.toString()}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getUserRank(userId: string) {
    try {
      const response = await this.client.get(`/leaderboard/rank/${userId}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // ============ HEALTH CHECK ============

  async healthCheck() {
    try {
      const response = await this.client.get('/health')
      return response.data
    } catch (error) {
      return { status: 'offline' }
    }
  }
}

export const api = new API()
