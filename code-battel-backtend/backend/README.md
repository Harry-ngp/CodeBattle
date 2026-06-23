# CodeBattle Backend

Real-time multiplayer coding battlefield backend.

## File Structure

```
backend/
├── src/
│   ├── config/             # Connection configurations (Supabase, Redis, Socket, Judge0)
│   ├── controllers/        # Request handlers
│   ├── routes/             # Express API routes
│   ├── middleware/         # Custom middlewares (Auth, Error, Validation)
│   ├── services/           # Business logic (Auth, Match, Question, Execution)
│   ├── sockets/            # Socket.io handlers (Lobby, Editor, Progress, Chat)
│   ├── utils/              # Helper utilities (Logger, Response templates, Constants)
│   ├── app.js              # Express app setup
│   └── server.js           # Server entry point & socket listener
├── .env                    # Environment variables template
├── package.json            # Node.js dependencies & scripts
└── README.md               # Documentation
```

## Getting Started

1. Copy `.env` file and set your variables:
   ```bash
   cp .env.example .env # or copy and fill variables manually
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run in development mode:
   ```bash
   npm run dev
   ```
