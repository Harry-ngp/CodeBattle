import { logger } from '../utils/logger.js';

export const registerLobbyHandlers = (io, socket) => {
  socket.on('lobby:join_queue', (data) => {
    logger.info(`Player ${socket.id} joined lobby queue with criteria:`, data);
    // Add player to queue
    socket.emit('lobby:queue_entered', { status: 'waiting' });
  });

  socket.on('lobby:leave_queue', () => {
    logger.info(`Player ${socket.id} left lobby queue`);
    // Remove player from queue
    socket.emit('lobby:queue_left', { status: 'idle' });
  });
};
