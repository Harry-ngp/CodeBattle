import { logger } from '../utils/logger.js';

// In-memory fallback store when Redis is unavailable
const memoryStore = new Map();
let redisAvailable = false;
let redisClient = null;

try {
  const Redis = (await import('ioredis')).default;
  const dotenv = (await import('dotenv')).default;
  dotenv.config();

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    retryStrategy(times) {
      if (times > 3) {
        logger.warn('Redis connection failed after 3 retries. Using in-memory fallback.');
        return null; // stop retrying
      }
      return Math.min(times * 200, 2000);
    },
  });

  redisClient.on('connect', () => {
    redisAvailable = true;
    logger.info('Connected to Redis server');
  });

  redisClient.on('error', (err) => {
    if (redisAvailable) {
      logger.error('Redis client error:', err.message);
    }
    redisAvailable = false;
  });

  redisClient.on('close', () => {
    redisAvailable = false;
  });

} catch (err) {
  logger.warn('Redis not available. Using in-memory fallback for code state caching.');
}

// Unified interface that falls back to in-memory store
const redis = {
  async get(key) {
    if (redisAvailable && redisClient) {
      try {
        return await redisClient.get(key);
      } catch (err) {
        logger.warn('Redis GET failed, falling back to memory:', err.message);
      }
    }
    return memoryStore.get(key) || null;
  },

  async setex(key, seconds, value) {
    if (redisAvailable && redisClient) {
      try {
        return await redisClient.setex(key, seconds, value);
      } catch (err) {
        logger.warn('Redis SETEX failed, falling back to memory:', err.message);
      }
    }
    memoryStore.set(key, value);
    // Auto-expire from memory store
    setTimeout(() => memoryStore.delete(key), seconds * 1000);
    return 'OK';
  },

  async set(key, value) {
    if (redisAvailable && redisClient) {
      try {
        return await redisClient.set(key, value);
      } catch (err) {
        logger.warn('Redis SET failed, falling back to memory:', err.message);
      }
    }
    memoryStore.set(key, value);
    return 'OK';
  },

  async del(key) {
    if (redisAvailable && redisClient) {
      try {
        return await redisClient.del(key);
      } catch (err) {
        logger.warn('Redis DEL failed, falling back to memory:', err.message);
      }
    }
    memoryStore.delete(key);
    return 1;
  },
};

export default redis;
