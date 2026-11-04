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

      // Let's find the opponent details
      let opponentDetails = null;
      if (match.creator_id && match.creator_id !== actualUserId) {
        opponentDetails = {
          opponentId: match.creator_id,
          opponentName: match.creator?.username || ("Player " + match.creator_id.slice(0, 4))
        };
      } else if (match.opponent_id && match.opponent_id !== actualUserId) {
        opponentDetails = {
          opponentId: match.opponent_id,
          opponentName: match.opponent?.username || ("Player " + match.opponent_id.slice(0, 4))
        };
      }

      if (opponentDetails) {
        const oppSavedCode = await redis.get(`match:${matchId}:code:${opponentDetails.opponentId}`);
        opponentDetails.linesOfCode = oppSavedCode ? oppSavedCode.split('\n').length : 0;
        opponentDetails.status = 'Coding';
        opponentDetails.testsPassed = 0;
        opponentDetails.totalTests = 10;
      }

      socket.emit('match:joined', { 
        matchId, 
        timeLimit: 900, 
        problem: problem,
        restoredCode: savedCode || null,
        opponent: opponentDetails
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

    const linesOfCode = code ? code.split('\n').length : 0;

    socket.to(`match:${matchId}`).emit('match:progress', {
      userId: actualUserId,
      linesOfCode,
      status: 'Coding'
    });
  });

  socket.on('match:progress', ({ matchId, userId, linesOfCode, status, testsPassed, totalTests }) => {
    const actualUserId = userId || socket.id;
    socket.to(`match:${matchId}`).emit('match:progress', {
      userId: actualUserId,
      linesOfCode,
      status,
      testsPassed,
      totalTests
    });
  });

  socket.on('match:submit', ({ code, language, matchId, userId }) => {
    const actualUserId = userId || socket.id;
    socket.to(`match:${matchId}`).emit('progress:update', {
      message: `Opponent ${actualUserId.slice(0, 4)} submitted code`
    });
  });
};
