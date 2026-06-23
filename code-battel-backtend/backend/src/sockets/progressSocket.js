import { logger } from '../utils/logger.js';

export const registerProgressHandlers = (io, socket) => {
  socket.on('progress:update', ({ matchId, testCasesPassed, totalTestCases }) => {
    logger.info(`Match ${matchId}: Player ${socket.id} progress: ${testCasesPassed}/${totalTestCases}`);
    // Broadcast progress to the opponent in the same match room
    socket.to(`match:${matchId}`).emit('progress:opponent_update', {
      testCasesPassed,
      totalTestCases,
    });
  });
};
