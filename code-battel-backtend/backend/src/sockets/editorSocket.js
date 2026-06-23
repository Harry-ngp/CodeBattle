import { logger } from '../utils/logger.js';

export const registerEditorHandlers = (io, socket) => {
  socket.on('editor:join_room', ({ roomId }) => {
    logger.info(`Player ${socket.id} joined editor room ${roomId}`);
    socket.join(`editor:${roomId}`);
  });

  socket.on('editor:code_change', ({ roomId, code }) => {
    // Broadcast code edits to everyone in the room except sender
    socket.to(`editor:${roomId}`).emit('editor:code_update', { code });
  });

  socket.on('editor:cursor_change', ({ roomId, cursorPosition }) => {
    // Broadcast cursor movements to everyone in the room except sender
    socket.to(`editor:${roomId}`).emit('editor:cursor_update', { 
      socketId: socket.id, 
      cursorPosition 
    });
  });
};
