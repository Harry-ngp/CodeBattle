# CodeBattle Frontend - Technical Requirements

Quick reference checklist for backend integration and feature implementation.

---

## 🔴 Critical Requirements

### Authentication
- [ ] JWT token-based authentication with 24-hour expiration
- [ ] Refresh token mechanism with no expiration (until revoked)
- [ ] Password hashing using bcrypt (salt rounds: 10+)
- [ ] Email validation on signup
- [ ] Duplicate username/email prevention
- [ ] "Remember me" functionality (30-day session)

### Core Match Flow
- [ ] Match creation with opponent waiting room
- [ ] Real-time code synchronization via WebSocket
- [ ] 15-minute match timer with countdown
- [ ] Test case execution via Judge0 or Docker sandbox
- [ ] Automatic submission on timer expiration
- [ ] Match result calculation and storage
- [ ] ELO rating updates (±50 points average)

### API Endpoints (Minimum 15 required)
```
Authentication:
  ✓ POST /auth/signup
  ✓ POST /auth/login
  ✓ POST /auth/refresh
  ✓ GET /auth/me

Topics:
  ✓ GET /topics (with filtering)
  ✓ GET /topics/:topicId

Matches:
  ✓ POST /matches/create
  ✓ GET /matches/:matchId
  ✓ POST /matches/:matchId/submit
  ✓ GET /matches/:matchId/analytics
  ✓ GET /matches/history

Leaderboard:
  ✓ GET /leaderboard
  ✓ GET /leaderboard/rank/:userId

Users:
  ✓ GET /users/:userId
  ✓ PUT /users/:userId
```

### WebSocket Events (Minimum 8 required)
```
Client → Server:
  ✓ match:join
  ✓ match:code_update (debounced)
  ✓ match:submit
  ✓ chat:message

Server → Client:
  ✓ match:joined
  ✓ match:progress_update
  ✓ match:submitted
  ✓ match:finished
  ✓ chat:message
  ✓ error
```

---

## 🟡 High Priority Features

### User Management
- [ ] Unique username validation
- [ ] User profile with bio, avatar, preferred languages
- [ ] User achievement system (badges/trophies)
- [ ] Activity tracking (lastActive timestamp)
- [ ] Language preference storage (TypeScript, Python, C++, Java)

### Lobby System
- [ ] Topic selection with difficulty filtering
- [ ] Search functionality for topics
- [ ] Category-based filtering (Arrays, Trees, Graphs, DP, SQL)
- [ ] Match difficulty selection
- [ ] Time limit customization (10-30 minutes)
- [ ] Public/private match options

### Battle Dashboard
- [ ] Split-screen code editor layout
- [ ] Real-time opponent progress bars
- [ ] Test case status indicators
- [ ] Live chat within battle room
- [ ] Code syntax highlighting for multiple languages
- [ ] Auto-complete and code formatting

### Analytics & Feedback
- [ ] Match result overview (won/lost/timing)
- [ ] Code complexity analysis (Time/Space)
- [ ] AI-powered feedback (via Gemini API)
- [ ] Optimal solution display
- [ ] Side-by-side code comparison

### Leaderboard
- [ ] Global rankings with ELO rating
- [ ] Time-range filtering (Weekly/Monthly/All-time)
- [ ] Win rate color coding (Green >80%, Yellow >60%, Red <60%)
- [ ] User hover card with quick stats
- [ ] Current user highlight
- [ ] ELO trend indicators (↑ ↓)

---

## 🟢 Additional Features

### Code Execution
- [ ] Support for 4+ programming languages (TypeScript, Python, C++, Java)
- [ ] Test case execution with timeout protection
- [ ] Memory limit enforcement (256MB default)
- [ ] Execution time tracking (<1s for frontend display)
- [ ] Error message display for compilation/runtime errors

### Data Persistence
- [ ] Match history with full details
- [ ] User statistics tracking
- [ ] Achievement unlock tracking
- [ ] ELO rating history (optional)
- [ ] Session replay capability (optional)

### User Experience
- [ ] Loading spinners for all async operations
- [ ] Error toast notifications
- [ ] Success confirmation messages
- [ ] Retry logic for failed API calls
- [ ] Debouncing for code updates (500ms)
- [ ] Local code auto-save every 30 seconds

### Search & Discovery
- [ ] Topic search with autocomplete
- [ ] Advanced filtering (difficulty + category + acceptance rate)
- [ ] Trending topics display
- [ ] Recommended topics based on win rate
- [ ] Recent matches quick access

---

## 📊 Data Validation Rules

### User
```typescript
username:   3-50 characters, alphanumeric + underscore
email:      Valid RFC 5322 format
password:   Minimum 8 characters
bio:        Maximum 500 characters
languages:  Array of max 5 valid language names
```

### Match
```typescript
timeLimit:  10-30 minutes (600-1800 seconds)
difficulty: "Easy" | "Medium" | "Hard"
status:     "waiting" | "active" | "finished" | "cancelled"
```

### Submission
```typescript
code:       Non-empty, max 50,000 characters
language:   Valid language ID (ts, py, cpp, java)
testsPassed: 0-max test cases (integer)
executionTime: 0-120,000 milliseconds (2 minutes max)
```

---

## 🎯 ELO Calculation

**Formula:**
```
newELO = currentELO + K * (result - expectedScore)

Where:
  K = 32 (standard)
  result = 1 (win) or 0 (loss)
  expectedScore = 1 / (1 + 10^((opponentELO - yourELO) / 400))
```

**Example:**
- Your ELO: 1500
- Opponent ELO: 1450
- Result: Win
- Expected Score: 0.56
- New ELO: 1500 + 32 * (1 - 0.56) = 1514

---

## 🔒 Security Requirements

- [ ] HTTPS only (not HTTP)
- [ ] CORS configured for frontend domain
- [ ] Rate limiting (100 req/min per IP)
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (input sanitization)
- [ ] CSRF tokens for state-changing operations
- [ ] Password requirements: Minimum 8 chars, mixed case
- [ ] JWT Secret: Minimum 256-bit entropy
- [ ] Refresh tokens: Stored in httpOnly cookies (not localStorage)

---

## 🧪 Testing Checklist

### Unit Tests
- [ ] ELO calculation accuracy
- [ ] Test case evaluation logic
- [ ] Form validation rules
- [ ] Debounce timing
- [ ] Token refresh logic

### Integration Tests
- [ ] User signup → login flow
- [ ] Match creation → join → submit → analytics
- [ ] Code submission with various languages
- [ ] WebSocket connection and message delivery
- [ ] Leaderboard ranking accuracy
- [ ] Error handling and retry logic

### E2E Tests
- [ ] Complete battle flow (signup to analytics)
- [ ] Multiple concurrent matches
- [ ] Network disconnection handling
- [ ] Token expiration and refresh
- [ ] Mobile responsive design

---

## 📱 Responsive Design Breakpoints

```css
Mobile:     < 640px   (single column, vertical layout)
Tablet:     640px     (2 columns, compact spacing)
Desktop:    1024px+   (3+ columns, full layout)
```

Required responsive elements:
- [ ] Navbar collapses to hamburger menu on mobile
- [ ] Battle arena switches to mobile-friendly layout
- [ ] Editor width adjusts to screen size
- [ ] Chat widget repositions for small screens
- [ ] Leaderboard scrolls horizontally on mobile

---

## 📈 Performance Targets

- [ ] Initial page load: < 3 seconds
- [ ] Code submission response: < 2 seconds
- [ ] WebSocket message latency: < 100ms
- [ ] Monaco Editor initialization: < 500ms
- [ ] Leaderboard pagination: < 1 second
- [ ] Analytics page load: < 1.5 seconds

---

## 🔄 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
NEXT_PUBLIC_GEMINI_API_KEY=your_key_here (optional)
NEXT_PUBLIC_JUDGE0_API_KEY=your_key_here (optional)
NEXT_PUBLIC_APP_ENV=development
```

---

## 📋 Deployment Checklist

- [ ] Environment variables configured
- [ ] API endpoint URLs updated for production
- [ ] JWT secret changed from default
- [ ] CORS origins whitelisted
- [ ] Database backups configured
- [ ] Error tracking (Sentry/LogRocket) enabled
- [ ] Monitoring and alerting setup
- [ ] Load testing completed
- [ ] Security audit passed

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-06-12 | Initial requirements document |

---

## Quick Start Checklist

For backend engineers starting integration:

1. [ ] Read FRONTEND_INTEGRATION.md completely
2. [ ] Set up 5 test users in database
3. [ ] Implement /auth endpoints first
4. [ ] Create /topics endpoint with sample data
5. [ ] Implement /matches/create and /matches/:matchId
6. [ ] Set up Socket.io with room handling
7. [ ] Integrate Judge0/Docker for code execution
8. [ ] Connect Gemini API for AI analysis
9. [ ] Implement ELO calculations
10. [ ] Test with frontend using Postman/Thunder Client
11. [ ] Enable CORS for frontend URL
12. [ ] Load test with multiple concurrent connections
