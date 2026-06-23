import { logger } from '../utils/logger.js';
import * as matchService from '../services/matchService.js';
import redis from '../config/redis.js';

export const registerMatchHandlers = (io, socket) => {
  socket.on('match:join', async ({ matchId, userId }) => {
    // If frontend doesn't provide userId, fallback to socket.id
    const actualUserId = userId || socket.id;
    logger.info(`Player ${actualUserId} joining match: ${matchId}`);
    socket.join(`match:${matchId}`);
    
    try {
      const match = await matchService.getMatchById(matchId);
      const problem = match.question || {
        title: "Waiting for problem",
        description: "Problem details were not found or haven't been assigned yet.",
      };

      // Restore previously written code from Redis if they disconnected
      const savedCode = await redis.get(`match:${matchId}:code:${actualUserId}`);

      socket.emit('match:joined', { 
        matchId, 
        timeLimit: 900, 
        problem: problem,
        restoredCode: savedCode || null
      });

      // Notify opponent
      socket.to(`match:${matchId}`).emit('match:opponent_joined', {
        opponentId: actualUserId,
        opponentName: "Player " + actualUserId.slice(0, 4)
      });
    } catch (error) {
      logger.error(`Error joining match ${matchId}:`, error);
      socket.emit('error', { message: 'Failed to join match' });
    }
  });

  socket.on('match:code_update', ({ code, language, matchId, userId }) => {
    const actualUserId = userId || socket.id;
    // Cache the latest code state to Redis with an expiry (e.g., 24h)
    redis.setex(`match:${matchId}:code:${actualUserId}`, 86400, code).catch(err => {
      logger.error('Redis error saving code state:', err);
    });

    socket.to(`match:${matchId}`).emit('match:code_update', {
      userId: actualUserId,
      code
    });
  });

  socket.on('match:submit', ({ code, language, matchId, userId }) => {
    const actualUserId = userId || socket.id;
    socket.to(`match:${matchId}`).emit('progress:update', {
      message: `Opponent ${actualUserId.slice(0, 4)} submitted code`
    });
  });
};
