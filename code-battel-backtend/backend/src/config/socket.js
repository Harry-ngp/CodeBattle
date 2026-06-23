import { Server } from 'socket.io';
import { logger } from '../utils/logger.js';

// Socket handlers imports
import { registerLobbyHandlers } from '../sockets/lobbySocket.js';
import { registerEditorHandlers } from '../sockets/editorSocket.js';
import { registerProgressHandlers } from '../sockets/progressSocket.js';
import { registerChatHandlers } from '../sockets/chatSocket.js';
import { registerMatchHandlers } from '../sockets/matchSocket.js';

let io = null;

export const initSocketServer = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Adjust to match allowed frontend origins in production
      methods: ['GET', 'POST'],
    },
  });

  logger.info('Socket.io server initialized');

  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    // Register handlers for specific domains
    registerLobbyHandlers(io, socket);
    registerEditorHandlers(io, socket);
    registerProgressHandlers(io, socket);
    registerChatHandlers(io, socket);
    registerMatchHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      logger.info(`Client disconnected: ${socket.id} (Reason: ${reason})`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized. Please call initSocketServer first.');
  }
  return io;
};
