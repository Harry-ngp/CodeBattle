import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import { logger } from './utils/logger.js';
import { initSocketServer } from './config/socket.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io Server
initSocketServer(server);

// Start listening
server.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled rejections and exceptions
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  // Optional: Graceful shutdown
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  // Optional: Graceful shutdown
});
