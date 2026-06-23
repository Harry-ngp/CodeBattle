# CodeBattle Frontend Integration Guide

**For Backend Engineers** - This document outlines all frontend pages, their requirements, and integration points.

---

## Table of Contents
1. [Project Structure](#project-structure)
2. [Environment Setup](#environment-setup)
3. [Page-by-Page Breakdown](#page-by-page-breakdown)
4. [API Endpoints Required](#api-endpoints-required)
5. [WebSocket Events](#websocket-events)
6. [Data Models & Types](#data-models--types)
7. [Authentication Flow](#authentication-flow)

---

## Project Structure

```
codebattle-frontend/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Reusable UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities & socket initialization
│   ├── services/         # API client (axios)
│   ├── store/            # Global state (Zustand)
│   └── types/            # TypeScript interfaces
├── public/               # Static assets
└── package.json          # Dependencies
```

---

## Environment Setup

Backend URL is configured via environment variables in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Both API and WebSocket should be served from the same backend URL.

---

## Page-by-Page Breakdown

### 1. **Home Page** (`/`)
- **File**: `src/app/page.tsx`
- **Purpose**: Landing page with navigation to battles and leaderboard
- **Components Used**: None (placeholder)
- **Data Needed**: None initially
- **Calls Backend**: No

**What it displays:**
- CodeBattle title
- "Start Battle" button → navigates to `/lobby`
- "View Leaderboard" button → displays top players

---

### 2. **Authentication Pages** (`/(auth)`)
- **File**: `src/app/(auth)/page.tsx`
- **Purpose**: User login page
- **Components Used**: Custom form inputs
- **Data Needed**: User credentials
- **Calls Backend**: Yes - Login API

**What it displays:**
- Email input
- Password input
- Login button
- Signup link

**Form Submission Flow:**
```
User enters credentials
  ↓
POST /auth/login (email, password)
  ↓
Backend returns: { token, user }
  ↓
Store token in localStorage
  ↓
Redirect to /lobby
```

---

### 3. **Lobby Page** (`/lobby`)
- **File**: `src/app/lobby/page.tsx`
- **Purpose**: Topic selection & match setup (Phase 1)
- **Components Used**: `TopicCard`, `TopicGrid`
- **Data Needed**: List of topics/problems
- **Calls Backend**: Yes - Get topics API

**What it displays:**
- Grid of topic cards (Arrays, Strings, DP, Graphs, etc.)
- Each card shows: Title, Description, Difficulty, Problem Count
- Click card → Create match and join queue

**Integration Points:**
- **GET /topics** - Fetch available topics
- **POST /matches** - Create a new match with selected topic
- **Socket Event**: `match:joined` - When queue finds opponent

---

### 4. **Battle Page** (`/battle/[matchId]`)
- **File**: `src/app/battle/[matchId]/page.tsx`
- **Purpose**: Live split-screen coding arena (Phase 2)
- **Components Used**: `MonacoEditor` (×2), `Dashboard`, `ChatWindow`
- **Data Needed**: Match data, problem, opponent info
- **Calls Backend**: WebSocket (real-time)

**What it displays:**
```
┌─────────────────────────────────────────┐
│  Header: Match Timer (15 min countdown) │
├─────────────────────┬───────────────────┤
│  YOUR CODE EDITOR   │ OPPONENT'S EDITOR │
│  (Editable)         │ (Read-only)       │
│                     │                   │
├─────────────────────┴───────────────────┤
│  Chat Window (Bottom)                   │
│  Messages & Opponent's Progress         │
└─────────────────────────────────────────┘
```

**Integration Points:**

**WebSocket Events (Listen):**
- `match:joined` - Match details & problem
- `match:opponent_joined` - Opponent's name & ID
- `match:code_update` - Opponent's code changes (real-time)
- `match:submitted` - When opponent submits solution
- `match:finished` - Match ended, winner info
- `chat:message` - Incoming chat messages

**WebSocket Events (Emit):**
- `match:join` - Join the match room
- `match:code_update` - Send your code (on every change or debounced)
- `match:submit` - Submit final solution
- `chat:message` - Send chat message

**API Calls:**
- **GET /matches/[matchId]** - Fetch match details initially
- **GET /topics/[topicId]** - Fetch problem statement

**Hook Used**: `useMatch()` - Manages match state, timer countdown

**Store Used**: `matchStore` (Zustand) - Centralized match state

---

### 5. **Analytics Page** (`/analytics`)
- **File**: `src/app/analytics/page.tsx`
- **Purpose**: Post-match analysis & AI feedback (Phase 3)
- **Components Used**: `Dashboard` (read-only), AI Feedback display
- **Data Needed**: Match results, code analysis
- **Calls Backend**: Yes - Get analytics API

**What it displays:**
- Side-by-side comparison of solutions
- Performance metrics (time, space complexity)
- AI-generated feedback & suggestions
- ELO rating changes
- Problem hints for next time

**Integration Points:**
- **GET /matches/[matchId]/analytics** - Fetch match analysis
- **GET /matches/[matchId]/ai-feedback** - AI suggestions
- **PUT /users/[userId]/elo** - Update player rating

---

## API Endpoints Required

### Authentication Endpoints

**POST** `/auth/login`
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "token": "jwt_token_here",
  "user": {
    "id": "user123",
    "username": "john_doe",
    "email": "user@example.com",
    "eloRating": 1200
  }
}
```

**POST** `/auth/signup`
```json
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "username": "john_doe"
}

Response:
{
  "token": "jwt_token_here",
  "user": { ... }
}
```

---

### User Endpoints

**GET** `/users/profile` (Auth required)
```json
Response:
{
  "id": "user123",
  "username": "john_doe",
  "email": "user@example.com",
  "avatar": "https://avatar-url.com",
  "eloRating": 1200,
  "matchesPlayed": 25,
  "matchesWon": 15
}
```

---

### Topic Endpoints

**GET** `/topics`
```json
Response:
[
  {
    "id": "topic1",
    "title": "Arrays",
    "description": "Practice array manipulation problems",
    "difficulty": "Medium",
    "problemCount": 15
  },
  {
    "id": "topic2",
    "title": "Strings",
    "description": "String manipulation & pattern matching",
    "difficulty": "Medium",
    "problemCount": 12
  }
]
```

**GET** `/topics/[topicId]`
```json
Response:
{
  "id": "topic1",
  "title": "Two Sum",
  "description": "Find two numbers that add up to target",
  "difficulty": "Easy",
  "examples": [
    {
      "input": "nums = [2,7,11,15], target = 9",
      "output": "[0,1]"
    }
  ],
  "constraints": [
    "2 <= nums.length <= 10^4",
    "-10^9 <= nums[i] <= 10^9"
  ],
  "timeLimit": 10,
  "memoryLimit": 256
}
```

---

### Match Endpoints

**POST** `/matches` (Auth required)
```json
Request:
{
  "topicId": "topic1"
}

Response:
{
  "id": "match123",
  "playerId": "user123",
  "status": "pending",
  "startTime": "2026-06-12T10:30:00Z",
  "problem": { ... }
}
```

**GET** `/matches/[matchId]` (Auth required)
```json
Response:
{
  "id": "match123",
  "playerId": "user123",
  "opponentId": "user456",
  "problem": { ... },
  "status": "active",
  "startTime": "2026-06-12T10:30:00Z",
  "playerCode": "function twoSum() { ... }",
  "opponentCode": "function twoSum() { ... }"
}
```

**POST** `/matches/[matchId]/submit` (Auth required)
```json
Request:
{
  "code": "function twoSum(nums, target) { ... }",
  "language": "typescript"
}

Response:
{
  "status": "accepted",
  "executionTime": 45,
  "memoryUsed": 52,
  "testsPassed": 50,
  "totalTests": 50
}
```

**GET** `/matches/[matchId]/analytics` (Auth required)
```json
Response:
{
  "matchId": "match123",
  "playerScore": 1250,
  "opponentScore": 980,
  "winner": "user123",
  "playerTimeComplexity": "O(n)",
  "opponentTimeComplexity": "O(n^2)",
  "eloDelta": { "player": +25, "opponent": -25 }
}
```

---

### Leaderboard Endpoint

**GET** `/leaderboard?limit=100`
```json
Response:
[
  {
    "rank": 1,
    "username": "top_player",
    "eloRating": 2150,
    "matchesWon": 120,
    "winRate": 85.5
  },
  {
    "rank": 2,
    "username": "john_doe",
    "eloRating": 1945,
    "matchesWon": 95,
    "winRate": 78.2
  }
]
```

---

## WebSocket Events

All WebSocket events use **Socket.io** on the same server as the REST API.

### Events Frontend LISTENS FOR (from backend):

**Event**: `match:joined`
```json
Payload:
{
  "matchId": "match123",
  "problem": {
    "title": "Two Sum",
    "description": "...",
    "examples": [...]
  },
  "timeLimit": 900
}

When: User joins a match
```

**Event**: `match:opponent_joined`
```json
Payload:
{
  "opponentId": "user456",
  "opponentName": "alice_code"
}

When: Opponent enters the battle
```

**Event**: `match:code_update`
```json
Payload:
{
  "userId": "user456",
  "code": "function twoSum() { ... }",
  "language": "typescript"
}

When: Opponent types code in real-time
```

**Event**: `match:submitted`
```json
Payload:
{
  "userId": "user456",
  "status": "accepted",
  "executionTime": 45,
  "testsPassed": 50
}

When: Opponent submits their solution
```

**Event**: `match:finished`
```json
Payload:
{
  "winnerId": "user123",
  "winnerCode": "function twoSum() { ... }",
  "eloDelta": { "user123": +25, "user456": -25 }
}

When: Match time expires or both submit
```

**Event**: `chat:message`
```json
Payload:
{
  "userId": "user456",
  "username": "alice_code",
  "message": "Nice solution!",
  "timestamp": "2026-06-12T10:35:00Z"
}

When: Opponent sends chat message
```

**Event**: `error`
```json
Payload:
{
  "message": "Match not found",
  "code": "MATCH_NOT_FOUND"
}

When: An error occurs
```

---

### Events Frontend EMITS TO (to backend):

**Event**: `match:join`
```json
Payload:
{
  "matchId": "match123"
}

Usage: Connect user to match room on Socket.io
```

**Event**: `match:code_update`
```json
Payload:
{
  "code": "function twoSum() { ... }",
  "language": "typescript"
}

Usage: Send real-time code updates (emit on every keystroke or debounced)
Frequency: Every 500ms (debounced) during battle
```

**Event**: `match:submit`
```json
Payload:
{
  "code": "function twoSum(nums, target) { ... }",
  "language": "typescript"
}

Usage: Submit final solution when user clicks "Submit"
```

**Event**: `chat:message`
```json
Payload:
{
  "message": "Great problem!"
}

Usage: Send chat message during match
```

**Event**: `chat:typing`
```json
Payload:
{
  "isTyping": true
}

Usage: Indicate user is typing (optional, for "opponent is typing..." indicator)
```

---

## Data Models & Types

### User Model
```typescript
interface User {
  id: string
  username: string
  email: string
  avatar?: string
  eloRating: number
  matchesPlayed: number
  matchesWon: number
  joinedAt: Date
}
```

### Problem Model
```typescript
interface Problem {
  id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: string
  examples: {
    input: string
    output: string
  }[]
  constraints: string[]
  timeLimit: number // seconds
  memoryLimit: number // MB
}
```

### Match Model
```typescript
interface Match {
  id: string
  playerId: string
  opponentId: string
  problem: Problem
  status: 'pending' | 'active' | 'finished'
  startTime: Date
  endTime?: Date
  playerCode: string
  opponentCode: string
  playerSubmissionTime?: number
  opponentSubmissionTime?: number
  playerPassed: boolean
  opponentPassed: boolean
}
```

### Submission Model
```typescript
interface Submission {
  id: string
  matchId: string
  userId: string
  code: string
  language: string
  submittedAt: Date
  status: 'accepted' | 'runtime_error' | 'time_limit_exceeded' | 'wrong_answer'
  executionTime: number // ms
  memoryUsed: number // MB
}
```

---

## Authentication Flow

1. **User visits home page** (`/`)
   - No auth required yet

2. **User clicks "Start Battle"**
   - Redirected to `/` (auth check middleware needed)
   - If not authenticated → Redirect to `/(auth)` login

3. **User logs in** via `/(auth)` page
   - Frontend: `POST /auth/login` with credentials
   - Backend: Validates, returns JWT token
   - Frontend: Store token in `localStorage`
   - All subsequent requests include: `Authorization: Bearer {token}`

4. **User selects topic** in `/lobby`
   - Frontend: `GET /topics` (with auth header)
   - Click topic → `POST /matches` to create match
   - Redirected to `/battle/[matchId]`

5. **User enters battle** at `/battle/[matchId]`
   - Frontend: Establish WebSocket connection
   - Emit: `match:join` event with matchId
   - Listen for: `match:joined`, `match:opponent_joined`, etc.

6. **Match concludes**
   - Frontend: Navigate to `/analytics` with matchId
   - Display match results & AI feedback

---

## Key Integration Notes for Backend Engineer

### 1. **Token Storage & Headers**
```javascript
// Frontend stores token in localStorage
localStorage.setItem('token', response.token)

// All API requests include auth header
Authorization: Bearer {token}
```

### 2. **WebSocket Authentication**
```javascript
// Connect WebSocket with token
const socket = io('http://localhost:5000', {
  auth: {
    token: localStorage.getItem('token')
  }
})
```

### 3. **Real-time Code Sync**
- Frontend sends code updates **debounced** (500ms)
- Backend should broadcast to opponent in real-time
- Use Socket.io rooms (one room per match)

### 4. **Match Timer**
- Frontend manages countdown timer UI locally
- Backend sets `timeLimit` (900 seconds = 15 min)
- When time expires → Emit `match:finished` from backend

### 5. **Error Handling**
- All API errors should return consistent format:
```json
{
  "error": true,
  "message": "descriptive error message",
  "code": "ERROR_CODE"
}
```

### 6. **CORS Configuration**
- Backend should allow CORS from `http://localhost:3000` (dev)
- In production, configure for your frontend domain

---

## Frontend Files Reference

| File | Purpose |
|------|---------|
| `src/services/api.ts` | Axios API client with auth interceptor |
| `src/lib/socket.ts` | Socket.io initialization & connection |
| `src/hooks/useSocket.ts` | Custom hook for socket management |
| `src/hooks/useMatch.ts` | Custom hook for match state & timer |
| `src/hooks/useEditor.ts` | Custom hook for editor state |
| `src/store/matchStore.ts` | Zustand global state for matches |
| `src/types/match.d.ts` | Match & submission TypeScript types |
| `src/types/socket.d.ts` | WebSocket event typing |

---

## Testing Integration

### Mock Backend Flow:
1. Backend engineer can test Socket.io events using Postman or similar
2. Frontend engineer can mock API responses in `src/services/api.ts`
3. Use `console.logs` to debug Socket.io events

### Common Issues:
- **CORS errors**: Ensure backend allows frontend origin
- **WebSocket fails**: Check `NEXT_PUBLIC_SOCKET_URL` in `.env.local`
- **Code sync delays**: Increase debounce delay if backend can't keep up
- **Match timer misalignment**: Sync server time with client time

---

**Questions?** Check the frontend hooks or component files for implementation details!
