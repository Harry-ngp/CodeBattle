# CodeBattle Frontend - Complete Implementation Guide

## 🚀 Project Overview

CodeBattle is a **real-time competitive programming platform** built with Next.js 14, featuring:
- Live split-screen code editors
- Real-time WebSocket communication
- AI-powered code analysis
- ELO-based ranking system
- Beautiful dark-mode UI

---

## 📁 Project Structure

```
codebattle-frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Landing page (Hero + Features)
│   │   ├── layout.tsx          # Root layout with Navbar/Footer
│   │   ├── globals.css         # Global styles & animations
│   │   │
│   │   ├── (auth)/             # Auth group routes
│   │   │   ├── layout.tsx      # Auth page layout
│   │   │   ├── page.tsx        # Login page
│   │   │   └── signup/page.tsx # Signup page
│   │   │
│   │   ├── lobby/page.tsx      # Topic selection & match setup
│   │   ├── battle/
│   │   │   ├── page.tsx        # Battle arena page
│   │   │   └── [matchId]/page.tsx # Dynamic match route
│   │   ├── analytics/page.tsx  # Match results & AI feedback
│   │   ├── leaderboard/page.tsx # Global rankings
│   │   └── profile/page.tsx    # User profile & stats
│   │
│   ├── components/
│   │   ├── common/
│   │   │   └── Navbar.tsx      # Navigation & Footer
│   │   ├── editor/
│   │   ├── chat/
│   │   ├── dashboard/
│   │   ├── lobby/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   ├── useSocket.ts        # Socket.io management
│   │   ├── useEditor.ts        # Editor state
│   │   └── useMatch.ts         # Match state & timer
│   │
│   ├── lib/
│   │   ├── socket.ts           # Socket.io client
│   │   └── utils.ts            # Helper functions
│   │
│   ├── services/
│   │   └── api.ts              # Axios API client
│   │
│   ├── store/
│   │   └── matchStore.ts       # Zustand global state
│   │
│   └── types/
│       ├── user.d.ts
│       ├── match.d.ts
│       └── socket.d.ts
│
├── public/                      # Static assets
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── .env.example
```

---

## 🎨 Pages & Features

### 1. **Landing Page** (`/`)
**Purpose**: Hero section with feature showcase

**Features**:
- Gradient hero headline
- Feature cards with hover effects
- Statistics showcase
- Call-to-action buttons
- Interactive element animations

**Components Used**:
- Custom gradient text
- Feature cards with hover effects
- Stats grid

**Backend Connection**: None initially

---

### 2. **Login Page** (`/(auth)`)
**Purpose**: User authentication

**Features**:
- Email/password form
- Error handling
- Remember me checkbox
- Social login buttons
- Link to signup

**Form Validation**:
- Email format validation
- Password requirement checking
- Error messages

**Backend Connection**:
```
POST /auth/login
Request: { email, password }
Response: { token, user }
```

---

### 3. **Signup Page** (`/(auth)/signup`)
**Purpose**: New user registration

**Features**:
- Username, email, password fields
- Password confirmation
- Terms acceptance checkbox
- Social signup options

**Backend Connection**:
```
POST /auth/signup
Request: { username, email, password }
Response: { token, user }
```

---

### 4. **Lobby/Dashboard** (`/lobby`)
**Purpose**: Topic selection & match initiation (Phase 1)

**Features**:
- Grid of problem topics
- Search & filter by difficulty
- Topic cards with details
- User statistics panel
- Quick stats display

**Topic Card Shows**:
- Title & category
- Difficulty badge (Easy/Medium/Hard)
- Problem count
- Challenge button

**Difficulty Colors**:
- Easy: Green
- Medium: Yellow
- Hard: Red

**Backend Connection**:
```
GET /topics - Fetch available topics
POST /matches - Create new match
Listen: match:joined event
```

---

### 5. **Battle Arena** (`/battle` & `/battle/[matchId]`)
**Purpose**: Real-time split-screen coding (Phase 2)

**Layout**:
```
┌─────────────────────────────────────────────────┐
│  Header: Problem Title | Timer | Score         │
├──────────┬──────────────────────┬──────────────┤
│          │                      │              │
│ Problem  │   YOUR EDITOR        │  OPPONENT    │
│ Details  │   (Editable)         │  EDITOR      │
│          │                      │  (Read-only) │
│ • Title  ├──────────────────────┤              │
│ • Desc   │   Output/Debug       │  Progress    │
│ • Example│                      │  Bar         │
│          ├──────────────────────┼──────────────┤
│          │   LIVE CHAT          │              │
└──────────┴──────────────────────┴──────────────┘
```

**Features**:
- Split-screen editors
- Problem statement panel
- Real-time progress tracking
- Live chat
- Countdown timer
- Run/Submit buttons
- Code syntax highlighting (ready for Monaco Editor)

**Real-time Updates**:
- Code synchronization (debounced 500ms)
- Opponent progress updates
- Chat messages
- Match status

**Backend Connection**:
```
Socket Events (Listen):
- match:joined
- match:opponent_joined
- match:code_update
- match:submitted
- match:finished
- chat:message

Socket Events (Emit):
- match:join
- match:code_update (debounced)
- match:submit
- chat:message
```

---

### 6. **Analytics Page** (`/analytics`)
**Purpose**: Post-match analysis & AI feedback (Phase 3)

**Tabs**:
1. **Overview** - Match statistics
2. **Complexity Analysis** - Time & space complexity
3. **AI Feedback** - AI-generated suggestions
4. **Code Comparison** - Side-by-side code view

**Features**:
- Match result card (Won/Lost with ELO change)
- Performance metrics
- Test cases passed
- Code quality scores
- Time & space complexity comparison
- AI-powered feedback
- Winning code display

**Backend Connection**:
```
GET /matches/[matchId]/analytics
GET /matches/[matchId]/ai-feedback
```

---

### 7. **Leaderboard** (`/leaderboard`)
**Purpose**: Global rankings & player statistics

**Features**:
- Ranked player table
- ELO ratings
- Win counts & win rates
- Time range filter (Weekly/Monthly/All-time)
- Rank badges (🥇🥈🥉)
- Your current rank highlight
- Performance stats

**Table Columns**:
- Rank (with medal emoji)
- Player (username + avatar)
- ELO Rating
- Total Wins
- Win Rate (color-coded)

**Your Stats Section**:
- Current rank
- Current ELO
- Win count
- Win percentage

**Backend Connection**:
```
GET /leaderboard?limit=100
```

---

### 8. **Profile Page** (`/profile`)
**Purpose**: User profile & statistics

**Features**:
- User avatar & bio
- Preferred programming languages
- Statistics grid (6 key metrics)
- Recent matches history
- Achievements/badges
- Edit profile button
- Action buttons (Start battle, Download stats)

**Stats Displayed**:
- Total battles
- Battles won
- Win rate percentage
- Current ELO
- Average solve time
- Best winning streak

**Recent Matches**:
- Opponent name
- Match result
- Time ago
- ELO change

**Achievements**:
- First Victory
- Hot Streak
- Speed Demon
- Perfect Code

**Backend Connection**:
```
GET /users/profile
PUT /users/profile (when editing)
GET /users/[userId]/matches
```

---

## 🎯 Key Components

### Navigation (`src/components/common/Navbar.tsx`)
- Sticky header with navigation links
- Logo with gradient
- Auth buttons
- Mobile responsive
- Footer with links

### UI Components (`src/components/ui/index.tsx`)
- Button (variants: primary, secondary, danger)
- Input field
- Modal dialog

### Custom Hooks

#### `useSocket()` - Socket.io Management
```typescript
const { socket, emit, on, off, isConnected } = useSocket()
```

#### `useEditor()` - Code Editor State
```typescript
const { code, language, output, isRunning, updateCode, runCode } = useEditor()
```

#### `useMatch()` - Match State & Timer
```typescript
const { matchId, status, timeRemaining, joinMatch, finishMatch } = useMatch()
```

---

## 🎨 Design System

### Color Palette
- **Dark Background**: `#1a1a1a` - `#2a2a2a`
- **Primary**: `#0066cc` - `#0052a3`
- **Success**: Green family
- **Warning**: Yellow family
- **Danger**: Red family

### Typography
- **Font**: Inter (sans-serif), Fira Code (monospace)
- **Headlines**: Bold, gradient text
- **Body**: Regular weight, 16px base

### Spacing
- Uses Tailwind's default scale
- 16px base unit
- Consistent padding/margins

### Responsive Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

---

## 🔌 WebSocket Events Reference

### Events Frontend Listens For
- `match:joined` - Match started
- `match:opponent_joined` - Opponent entered
- `match:code_update` - Opponent code changed
- `match:submitted` - Opponent submitted
- `match:finished` - Match ended
- `chat:message` - Chat message received
- `error` - Error occurred

### Events Frontend Emits
- `match:join` - Join match room
- `match:code_update` - Send code (debounced)
- `match:submit` - Submit solution
- `chat:message` - Send chat message
- `chat:typing` - Indicate typing

---

## 📱 Responsive Design

All pages are fully responsive:
- **Mobile** (< 640px): Single column, stacked layout
- **Tablet** (640px - 1024px): 2-column grid where applicable
- **Desktop** (> 1024px): Full 3-column layouts

---

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```
Open http://localhost:3000

### Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## 📊 State Management

### Global State (Zustand)
- `matchStore` - Active match data
  - matchId, status, timeRemaining
  - playerCode, opponentCode
  - problem details

### Local State (React Hooks)
- Component-level state for forms
- Editor state with `useEditor()`
- Socket connection with `useSocket()`

---

## 🔐 Authentication Flow

1. User navigates to login
2. Submits credentials
3. Frontend calls `POST /auth/login`
4. Backend returns JWT token
5. Token stored in localStorage
6. All subsequent API requests include auth header
7. Socket.io connection authenticated

---

## 📝 Integration Checklist

- [ ] Backend login endpoint implemented
- [ ] Backend signup endpoint implemented  
- [ ] Backend topics endpoint implemented
- [ ] Backend match creation endpoint implemented
- [ ] Backend WebSocket server set up
- [ ] Backend code execution engine ready
- [ ] Backend AI feedback API ready
- [ ] Database schema implemented
- [ ] Leaderboard algorithm implemented
- [ ] ELO rating system implemented

---

## 🎯 Next Steps for Backend Engineer

1. Implement all REST API endpoints (see FRONTEND_REQUIREMENTS.md)
2. Set up Socket.io WebSocket server
3. Implement match queue system
4. Build code execution sandbox
5. Create AI feedback engine
6. Set up Elo rating calculations
7. Configure CORS for frontend domain
8. Test all endpoints against frontend

---

## 📚 Additional Resources

- See `FRONTEND_INTEGRATION.md` for detailed integration specs
- See `FRONTEND_REQUIREMENTS.md` for endpoint checklist
- Check `src/types/*.d.ts` for data structure definitions

---

**Happy coding! 🚀**
