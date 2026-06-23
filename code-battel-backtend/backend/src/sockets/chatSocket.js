import { logger } from '../utils/logger.js';

export const registerChatHandlers = (io, socket) => {
  socket.on('chat:join_room', ({ roomId }) => {
    logger.info(`Player ${socket.id} joined chat room ${roomId}`);
    socket.join(`chat:${roomId}`);
  });

  socket.on('chat:send_message', ({ roomId, message }) => {
    logger.info(`Player ${socket.id} sent message to room ${roomId}: ${message.content}`);
    // Broadcast the message to all clients in the room
    io.to(`chat:${roomId}`).emit('chat:receive_message', message);
  });
};
