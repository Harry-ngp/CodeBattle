# Frontend Requirements Checklist

**For Backend Engineers** - Quick reference of all endpoints and events needed.
*Looking for frontend-only technical requirements? See [codebattle-frontend/FRONTEND_ONLY_REQUIREMENTS.md](./codebattle-frontend/FRONTEND_ONLY_REQUIREMENTS.md).*

---

## REST API Endpoints Required

### Authentication
- [ ] `POST /auth/login` - User login
- [ ] `POST /auth/signup` - User registration

### Users
- [ ] `GET /users/profile` - Get user profile (auth required)
- [ ] `PUT /users/profile` - Update user profile (auth required)

### Topics
- [ ] `GET /topics` - List all available topics
- [ ] `GET /topics/[topicId]` - Get specific topic/problem details

### Matches
- [ ] `POST /matches` - Create new match (auth required)
- [ ] `GET /matches/[matchId]` - Get match details (auth required)
- [ ] `POST /matches/[matchId]/submit` - Submit solution (auth required)
- [ ] `GET /matches/[matchId]/analytics` - Get match analytics (auth required)

### Leaderboard
- [ ] `GET /leaderboard?limit=100` - Get top players

---

## WebSocket Events

### Frontend Listens For (Backend Emits)
- [ ] `match:joined` - User joined match with problem
- [ ] `match:opponent_joined` - Opponent entered the battle
- [ ] `match:code_update` - Opponent's code changed
- [ ] `match:submitted` - Opponent submitted solution
- [ ] `match:finished` - Match ended with winner
- [ ] `chat:message` - Chat message received
- [ ] `error` - Error occurred

### Frontend Emits (Backend Listens)
- [ ] `match:join` - Join match room
- [ ] `match:code_update` - Send code update (debounced ~500ms)
- [ ] `match:submit` - Submit final solution
- [ ] `chat:message` - Send chat message
- [ ] `chat:typing` - Indicate typing status (optional)

---

## Data Models Expected

### User Response
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "avatar": "string (optional)",
  "eloRating": "number",
  "matchesPlayed": "number",
  "matchesWon": "number",
  "joinedAt": "ISO date"
}
```

### Problem Response
```json
{
  "id": "string",
  "title": "string",
  "description": "string",
  "difficulty": "Easy | Medium | Hard",
  "category": "string",
  "examples": [
    { "input": "string", "output": "string" }
  ],
  "constraints": ["string"],
  "timeLimit": "number (seconds)",
  "memoryLimit": "number (MB)"
}
```

### Match Response
```json
{
  "id": "string",
  "playerId": "string",
  "opponentId": "string",
  "problem": "Problem object",
  "status": "pending | active | finished",
  "startTime": "ISO date",
  "endTime": "ISO date (optional)",
  "playerCode": "string",
  "opponentCode": "string"
}
```

---

## Configuration Needed

Frontend expects these environment variables on backend:

```env
# Frontend will call:
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# Backend should listen on port 5000
```

---

## Authentication

All API endpoints (except `/auth/login` and `/auth/signup`) require:

```
Authorization: Bearer {jwt_token}
```

Token should be returned from login/signup and stored in frontend's localStorage.

---

## WebSocket Room Structure

**Room Naming Convention:**
```
match:{matchId}
```

All match-related events should be broadcast to players in this room.

---

## Response Format

### Success Response
```json
{
  "data": { ... },
  "message": "Success message (optional)"
}
```

### Error Response
```json
{
  "error": true,
  "message": "Error description",
  "code": "ERROR_CODE (optional)"
}
```

---

## Time Limits & Defaults

- Match duration: **900 seconds (15 minutes)**
- Code sync debounce: **~500ms** from frontend
- Problem difficulty options: **Easy, Medium, Hard**

---

**See `FRONTEND_INTEGRATION.md` for detailed information on each endpoint and event!**
