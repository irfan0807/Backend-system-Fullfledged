const Redis = require('ioredis');
const logger = require('../utils/logger');

const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
});

redisClient.on('connect', () => {
  logger.info('API Gateway connected to Redis');
});

redisClient.on('error', (err) => {
  logger.error('API Gateway Redis connection error:', err);
});

redisClient.on('close', () => {
  logger.warn('API Gateway Redis connection closed');
});

module.exports = redisClient;