import { createClient } from 'redis';
import logger from '../utils/logger';

// In-Memory cache fallback if Redis connection fails or is not configured
class MemoryCache {
  private cache = new Map<string, { value: string; expiresAt: number }>();

  async get(key: string): Promise<string | null> {
    const data = this.cache.get(key);
    if (!data) return null;
    if (Date.now() > data.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return data.value;
  }

  async set(key: string, value: string): Promise<void> {
    // Default 1 hour
    await this.setex(key, 3600, value);
  }

  async setex(key: string, seconds: number, value: string): Promise<void> {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + seconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }
}

let redisClient: any = null;
let useMemoryFallback = true;
const memoryCache = new MemoryCache();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const connectRedis = async () => {
  try {
    redisClient = createClient({ url: REDIS_URL });
    redisClient.on('error', (err) => {
      logger.warn(`Redis Client Error, falling back to MemoryCache: ${err.message}`);
      useMemoryFallback = true;
    });

    await redisClient.connect();
    useMemoryFallback = false;
    logger.info('Connected to Redis successfully');
  } catch (error) {
    logger.warn(`Could not connect to Redis, utilizing in-memory cache: ${error.message}`);
    useMemoryFallback = true;
  }
};

export const cacheService = {
  get: async (key: string): Promise<string | null> => {
    if (useMemoryFallback || !redisClient) {
      return memoryCache.get(key);
    }
    try {
      return await redisClient.get(key);
    } catch (e) {
      return memoryCache.get(key);
    }
  },

  set: async (key: string, value: string): Promise<void> => {
    if (useMemoryFallback || !redisClient) {
      return memoryCache.set(key, value);
    }
    try {
      await redisClient.set(key, value);
    } catch (e) {
      await memoryCache.set(key, value);
    }
  },

  setex: async (key: string, seconds: number, value: string): Promise<void> => {
    if (useMemoryFallback || !redisClient) {
      return memoryCache.setex(key, seconds, value);
    }
    try {
      await redisClient.setEx(key, seconds, value);
    } catch (e) {
      await memoryCache.setex(key, seconds, value);
    }
  },

  del: async (key: string): Promise<void> => {
    if (useMemoryFallback || !redisClient) {
      return memoryCache.del(key);
    }
    try {
      await redisClient.del(key);
    } catch (e) {
      await memoryCache.del(key);
    }
  },
};

export default cacheService;
export { memoryCache };
