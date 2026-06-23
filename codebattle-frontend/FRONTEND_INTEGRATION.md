# CodeBattle Frontend - Integration Guide

Complete backend integration specifications for CodeBattle platform. This document defines all API endpoints, WebSocket events, data models, and integration requirements.

---

## 📋 Table of Contents
1. [REST API Endpoints](#rest-api-endpoints)
2. [WebSocket Events](#websocket-events)
3. [Data Models](#data-models)
4. [Authentication Flow](#authentication-flow)
5. [Error Handling](#error-handling)
6. [Integration Checklist](#integration-checklist)

---

## 🔌 REST API Endpoints

All endpoints use JSON request/response format. Base URL: `http://localhost:5000/api` (configurable via `.env.local`)

### Authentication Endpoints

#### POST `/auth/signup`
Register a new user.

**Request:**
```json
{
  "username": "awesome_coder_123",
  "email": "user@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "username": "awesome_coder_123",
    "email": "user@example.com",
    "eloRating": 1000,
    "matchesPlayed": 0,
    "matchesWon": 0,
    "joinedAt": "2026-06-12T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "ref_token_xyz..."
}
```

**Error (400):**
```json
{
  "error": "Username already exists",
  "code": "USERNAME_TAKEN"
}
```

---

#### POST `/auth/login`
Authenticate user and return JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "rememberMe": true
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "username": "awesome_coder_123",
    "email": "user@example.com",
    "eloRating": 1450,
    "matchesPlayed": 127,
    "matchesWon": 76,
    "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user_123"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400
}
```

---

#### POST `/auth/refresh`
Refresh JWT token using refresh token.

**Request:**
```json
{
  "refreshToken": "ref_token_xyz..."
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400
}
```

---

#### GET `/auth/me`
Get current authenticated user profile. **Requires JWT token in Authorization header.**

**Response (200):**
```json
{
  "id": "user_123",
  "username": "awesome_coder_123",
  "email": "user@example.com",
  "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user_123",
  "bio": "Passionate about algorithms",
  "eloRating": 1450,
  "matchesPlayed": 127,
  "matchesWon": 76,
  "preferredLanguages": ["TypeScript", "Python", "C++"],
  "joinedAt": "2025-01-15T08:00:00Z",
  "lastActive": "2026-06-12T10:30:00Z"
}
```

---

### Topic/Problem Endpoints

#### GET `/topics`
Get all available topics with filtering.

**Query Parameters:**
- `difficulty` (optional): "Easy" | "Medium" | "Hard"
- `category` (optional): "Arrays" | "Linked Lists" | "Trees" | "Graphs" | "DP" | "SQL"
- `search` (optional): Search term
- `limit` (default: 20): Results per page
- `offset` (default: 0): Pagination offset

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "topic_1",
      "title": "Two Sum Challenge",
      "difficulty": "Easy",
      "category": "Arrays",
      "description": "Find two numbers that sum to target",
      "problems": 342,
      "acceptanceRate": 76.5,
      "averageSolveTime": "4m 32s"
    },
    {
      "id": "topic_2",
      "title": "Linked List Reversal",
      "difficulty": "Medium",
      "category": "Linked Lists",
      "description": "Reverse a linked list efficiently",
      "problems": 156,
      "acceptanceRate": 68.2,
      "averageSolveTime": "7m 15s"
    }
  ],
  "total": 150,
  "page": 1,
  "pageSize": 20
}
```

---

#### GET `/topics/:topicId`
Get detailed topic with test cases.

**Response (200):**
```json
{
  "id": "topic_1",
  "title": "Two Sum Challenge",
  "difficulty": "Medium",
  "category": "Arrays",
  "description": "Given an array of integers and a target, find two numbers that add up to target.",
  "examples": [
    {
      "input": "[2, 7, 11, 15], target = 9",
      "output": "[0, 1]",
      "explanation": "2 + 7 = 9"
    }
  ],
  "constraints": [
    "2 ≤ nums.length ≤ 10⁴",
    "-10⁹ ≤ nums[i] ≤ 10⁹",
    "Each input has exactly one solution"
  ],
  "timeLimit": 15,
  "memoryLimit": 256,
  "testCases": [
    {
      "input": "[2, 7, 11, 15]",
      "expectedOutput": "[0, 1]",
      "hidden": false
    },
    {
      "input": "[3, 2, 4]",
      "expectedOutput": "[1, 2]",
      "hidden": true
    }
  ]
}
```

---

### Match Endpoints

#### POST `/matches/create`
Create a new match/battle.

**Request:**
```json
{
  "topicId": "topic_1",
  "difficulty": "Medium",
  "timeLimit": 15,
  "language": "TypeScript",
  "isPrivate": false
}
```

**Response (201):**
```json
{
  "success": true,
  "match": {
    "matchId": "match_abc123",
    "hostId": "user_123",
    "topicId": "topic_1",
    "status": "waiting_for_opponent",
    "difficulty": "Medium",
    "timeLimit": 15,
    "createdAt": "2026-06-12T10:30:00Z",
    "expiresAt": "2026-06-12T10:45:00Z",
    "joinCode": "CODE123"
  }
}
```

---

#### GET `/matches/:matchId`
Get match details.

**Response (200):**
```json
{
  "matchId": "match_abc123",
  "hostId": "user_123",
  "opponentId": "user_456",
  "topicId": "topic_1",
  "status": "active",
  "difficulty": "Medium",
  "timeLimit": 15,
  "startedAt": "2026-06-12T10:30:00Z",
  "expiresAt": "2026-06-12T10:45:00Z",
  "players": [
    {
      "userId": "user_123",
      "username": "awesome_coder_123",
      "status": "coding",
      "testsPassedCount": 25,
      "totalTestsCount": 50,
      "submittedCode": null
    },
    {
      "userId": "user_456",
      "username": "code_master_99",
      "status": "coding",
      "testsPassedCount": 20,
      "totalTestsCount": 50,
      "submittedCode": null
    }
  ]
}
```

---

#### POST `/matches/:matchId/submit`
Submit solution code for evaluation.

**Request:**
```json
{
  "code": "function twoSum(nums, target) { ... }",
  "language": "TypeScript"
}
```

**Response (200):**
```json
{
  "success": true,
  "submission": {
    "submissionId": "sub_xyz789",
    "matchId": "match_abc123",
    "userId": "user_123",
    "status": "accepted",
    "testsPassed": 50,
    "testsTotal": 50,
    "executionTime": 12.5,
    "memoryUsed": 45.2,
    "timestamp": "2026-06-12T10:42:30Z"
  }
}
```

**Response (400) - Wrong Answer:**
```json
{
  "success": false,
  "status": "wrong_answer",
  "testsPassed": 35,
  "testsTotal": 50,
  "failedTestCase": {
    "input": "[3, 2, 4]",
    "expectedOutput": "[1, 2]",
    "actualOutput": "[2, 1]"
  }
}
```

---

#### GET `/matches/:matchId/analytics`
Get match results and analytics.

**Response (200):**
```json
{
  "matchId": "match_abc123",
  "duration": 900,
  "winner": "user_123",
  "results": {
    "user_123": {
      "username": "awesome_coder_123",
      "status": "accepted",
      "testsPassed": 50,
      "testsTotal": 50,
      "executionTime": 120.5,
      "memoryUsed": 45.2,
      "eloChange": 45,
      "newEloRating": 1495,
      "aiScore": 8.5,
      "aiAnalysis": "Great solution! Consider optimizing space complexity."
    },
    "user_456": {
      "username": "code_master_99",
      "status": "wrong_answer",
      "testsPassed": 42,
      "testsTotal": 50,
      "executionTime": 300.0,
      "memoryUsed": 120.5,
      "eloChange": -35,
      "newEloRating": 1415,
      "aiScore": 6.2,
      "aiAnalysis": "Edge case handling needed. Check null inputs."
    }
  },
  "optimalSolution": {
    "code": "function twoSum(nums, target) { ... }",
    "complexity": {
      "time": "O(n)",
      "space": "O(n)"
    },
    "explanation": "Use a hash map to track seen values..."
  }
}
```

---

#### GET `/matches/history`
Get user's match history.

**Query Parameters:**
- `limit` (default: 20): Results per page
- `offset` (default: 0): Pagination offset
- `status` (optional): "won" | "lost" | "all"

**Response (200):**
```json
{
  "success": true,
  "matches": [
    {
      "matchId": "match_abc123",
      "opponent": {
        "userId": "user_456",
        "username": "code_master_99",
        "eloRating": 1450
      },
      "result": "won",
      "eloChange": 45,
      "timeAgo": "2h ago",
      "topicId": "topic_1",
      "difficulty": "Medium"
    }
  ],
  "total": 127,
  "won": 76,
  "lost": 51,
  "winRate": 59.8
}
```

---

### Leaderboard Endpoints

#### GET `/leaderboard`
Get global leaderboard rankings.

**Query Parameters:**
- `timeRange` (default: "all"): "weekly" | "monthly" | "all"
- `limit` (default: 100): Results to return
- `offset` (default: 0): Pagination offset

**Response (200):**
```json
{
  "success": true,
  "timeRange": "all",
  "data": [
    {
      "rank": 1,
      "userId": "user_789",
      "username": "algorithm_guru",
      "eloRating": 2150,
      "matchesWon": 234,
      "matchesTotal": 267,
      "winRate": 87.6,
      "lastActive": "5m ago",
      "badge": "🏆",
      "trend": "↑ 12"
    },
    {
      "rank": 2,
      "userId": "user_123",
      "username": "awesome_coder_123",
      "eloRating": 1495,
      "matchesWon": 76,
      "matchesTotal": 127,
      "winRate": 59.8,
      "lastActive": "now",
      "badge": "🥈",
      "trend": "↑ 2"
    }
  ],
  "total": 5432,
  "page": 1,
  "pageSize": 100
}
```

---

#### GET `/leaderboard/rank/:userId`
Get specific user's leaderboard rank.

**Response (200):**
```json
{
  "rank": 2,
  "userId": "user_123",
  "username": "awesome_coder_123",
  "eloRating": 1495,
  "percentile": 99.95,
  "matchesWon": 76,
  "matchesTotal": 127,
  "winRate": 59.8
}
```

---

### User Profile Endpoints

#### GET `/users/:userId`
Get user public profile.

**Response (200):**
```json
{
  "userId": "user_123",
  "username": "awesome_coder_123",
  "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user_123",
  "bio": "Passionate about algorithms",
  "eloRating": 1495,
  "matchesPlayed": 127,
  "matchesWon": 76,
  "winRate": 59.8,
  "preferredLanguages": ["TypeScript", "Python", "C++"],
  "joinedAt": "2025-01-15T08:00:00Z",
  "achievements": [
    {
      "id": "first_win",
      "title": "First Victory",
      "description": "Won your first match",
      "unlockedAt": "2025-01-16T14:30:00Z"
    }
  ],
  "stats": {
    "totalBattles": 127,
    "totalWins": 76,
    "currentStreak": 3,
    "longestStreak": 12,
    "averageSolveTime": "4m 32s",
    "easyWinRate": 85.5,
    "mediumWinRate": 60.2,
    "hardWinRate": 32.1
  }
}
```

---

#### PUT `/users/:userId`
Update user profile. **Requires authentication.**

**Request:**
```json
{
  "bio": "Updated bio",
  "preferredLanguages": ["TypeScript", "Python"],
  "avatar": "avatar_url"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": { ...updated user data... }
}
```

---

## 🔌 WebSocket Events

All WebSocket events are handled via Socket.io connections. Base namespace: `/` (root)

### Client → Server (Emit)

#### `match:join`
Join a match room.

**Payload:**
```json
{
  "matchId": "match_abc123",
  "userId": "user_123",
  "username": "awesome_coder_123"
}
```

---

#### `match:code_update`
Send code update (debounced, ~500ms).

**Payload:**
```json
{
  "matchId": "match_abc123",
  "userId": "user_123",
  "code": "function twoSum(nums, target) { ... }",
  "language": "TypeScript",
  "timestamp": 1686474630000
}
```

---

#### `match:submit`
Submit final solution.

**Payload:**
```json
{
  "matchId": "match_abc123",
  "userId": "user_123",
  "code": "function twoSum(nums, target) { ... }",
  "language": "TypeScript"
}
```

---

#### `chat:message`
Send chat message during match.

**Payload:**
```json
{
  "matchId": "match_abc123",
  "userId": "user_123",
  "username": "awesome_coder_123",
  "message": "Good luck!",
  "timestamp": 1686474630000
}
```

---

#### `match:typing`
Send typing indicator.

**Payload:**
```json
{
  "matchId": "match_abc123",
  "userId": "user_123",
  "isTyping": true
}
```

---

### Server → Client (On/Listen)

#### `match:joined`
Emitted when player joins match room.

**Payload:**
```json
{
  "matchId": "match_abc123",
  "players": [
    {
      "userId": "user_123",
      "username": "awesome_coder_123",
      "status": "joined"
    },
    {
      "userId": "user_456",
      "username": "code_master_99",
      "status": "joined"
    }
  ]
}
```

---

#### `match:opponent_joined`
Emitted when opponent joins.

**Payload:**
```json
{
  "opponentId": "user_456",
  "username": "code_master_99",
  "status": "ready"
}
```

---

#### `match:code_update`
Receive opponent's code update.

**Payload:**
```json
{
  "userId": "user_456",
  "code": "function twoSum(nums, target) { ... }",
  "language": "TypeScript"
}
```

---

#### `match:progress_update`
Receive opponent's test progress.

**Payload:**
```json
{
  "userId": "user_456",
  "testsPassedCount": 20,
  "testsTotal": 50,
  "testsPassed": [1, 2, 3, 4, 5]
}
```

---

#### `match:submitted`
Emitted when opponent submits.

**Payload:**
```json
{
  "userId": "user_456",
  "status": "accepted",
  "testsPassed": 50,
  "testsTotal": 50,
  "executionTime": 120.5,
  "memoryUsed": 45.2
}
```

---

#### `match:finished`
Emitted when match ends (timer or both submitted).

**Payload:**
```json
{
  "matchId": "match_abc123",
  "winner": "user_123",
  "results": {
    "user_123": {
      "status": "accepted",
      "testsPassed": 50,
      "eloChange": 45
    },
    "user_456": {
      "status": "wrong_answer",
      "testsPassed": 42,
      "eloChange": -35
    }
  }
}
```

---

#### `chat:message`
Receive chat message.

**Payload:**
```json
{
  "userId": "user_456",
  "username": "code_master_99",
  "message": "You too!",
  "timestamp": 1686474632000
}
```

---

#### `error`
Error event.

**Payload:**
```json
{
  "code": "INVALID_MATCH",
  "message": "Match not found"
}
```

---

## 📊 Data Models

### User Model
```typescript
{
  id: string;              // UUID
  username: string;        // Unique, 3-50 chars
  email: string;           // Unique, valid email
  password: string;        // Hashed (bcrypt)
  avatar: string;          // Avatar URL or ID
  bio: string;             // Optional
  eloRating: number;       // Initial: 1000
  matchesPlayed: number;
  matchesWon: number;
  preferredLanguages: string[]; // Max 5
  joinedAt: Date;
  lastActive: Date;
}
```

### Match Model
```typescript
{
  matchId: string;         // UUID
  hostId: string;          // User ID
  opponentId?: string;     // User ID
  topicId: string;         // Topic ID
  status: string;          // "waiting" | "active" | "finished"
  difficulty: string;      // "Easy" | "Medium" | "Hard"
  timeLimit: number;       // Minutes
  startedAt: Date;
  expiresAt: Date;
  submissions: {
    [userId: string]: {
      code: string;
      language: string;
      status: string;      // "accepted" | "wrong_answer" | "timeout"
      testsPassed: number;
      executionTime: number;
      memoryUsed: number;
    }
  }
}
```

### Submission Model
```typescript
{
  submissionId: string;
  matchId: string;
  userId: string;
  code: string;
  language: string;
  status: string;          // "accepted" | "wrong_answer" | "timeout"
  testsPassed: number;
  testsTotal: number;
  executionTime: number;   // Milliseconds
  memoryUsed: number;      // MB
  aiScore: number;         // 1-10
  aiAnalysis: string;
  createdAt: Date;
}
```

---

## 🔐 Authentication Flow

1. **Signup**: POST `/auth/signup` → Returns JWT + user data
2. **Login**: POST `/auth/login` → Returns JWT + user data
3. **Store Token**: Save JWT to localStorage as `authToken`
4. **API Requests**: Include token in `Authorization: Bearer {token}` header
5. **Token Refresh**: Call `/auth/refresh` before expiration (86400 seconds)
6. **Logout**: Clear localStorage + disconnect Socket

---

## ⚠️ Error Handling

All error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "error_details"
  }
}
```

**Common Error Codes:**
- `UNAUTHORIZED` (401): Missing/invalid token
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `VALIDATION_ERROR` (400): Invalid input
- `CONFLICT` (409): Resource already exists
- `RATE_LIMIT` (429): Too many requests
- `SERVER_ERROR` (500): Internal server error

---

## ✅ Integration Checklist

### Backend Requirements
- [ ] Database setup (PostgreSQL with Users, Matches, Submissions, Questions tables)
- [ ] Auth service (JWT, refresh tokens, password hashing)
- [ ] Match engine (Judge0/Docker integration for code execution)
- [ ] Redis setup (for live match state and Pub/Sub)
- [ ] Gemini AI API integration (for code analysis)
- [ ] WebSocket server (Socket.io with namespace routing)
- [ ] ELO rating calculations (win/loss adjustment)
- [ ] Test case management (JSON format with hidden cases)

### Frontend Requirements
- [ ] JWT token storage and refresh
- [ ] Socket.io connection management
- [ ] Protected routes (redirect to login if no token)
- [ ] Error boundary components
- [ ] Loading states for all async operations
- [ ] Form validation (client-side)
- [ ] Real-time leaderboard updates
- [ ] Code syntax highlighting (Monaco Editor)

### Testing Requirements
- [ ] Mock API responses
- [ ] Test WebSocket events
- [ ] Test form validation
- [ ] Test Elo calculations
- [ ] Test match creation/join flow
- [ ] Test code submission flow

---

## 📞 Support & Questions

For integration issues or clarifications, refer to the Feature Specification document or contact the frontend team.

**Last Updated**: 2026-06-12  
**Version**: 1.0.0
