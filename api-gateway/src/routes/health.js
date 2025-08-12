const express = require('express');
const UserClient = require('../clients/userClient');
const OrderClient = require('../clients/orderClient');
const redisClient = require('../config/redis');
const logger = require('../utils/logger');

const router = express.Router();

// Health check endpoint
router.get('/', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      'api-gateway': 'healthy',
      'user-service': 'unknown',
      'order-service': 'unknown',
      'notification-service': 'healthy', // Assuming healthy since it's consumer-based
      'analytics-service': 'healthy', // Assuming healthy since it's consumer-based
      'redis': 'unknown'
    },
    uptime: process.uptime()
  };

  try {
    // Check User Service
    try {
      await UserClient.listUsers(1, 1);
      health.services['user-service'] = 'healthy';
    } catch (error) {
      health.services['user-service'] = 'unhealthy';
      health.status = 'degraded';
    }

    // Check Order Service
    try {
      await OrderClient.listOrders(null, 1, 1);
      health.services['order-service'] = 'healthy';
    } catch (error) {
      health.services['order-service'] = 'unhealthy';
      health.status = 'degraded';
    }

    // Check Redis
    try {
      await redisClient.ping();
      health.services['redis'] = 'healthy';
    } catch (error) {
      health.services['redis'] = 'unhealthy';
      health.status = 'degraded';
    }

  } catch (error) {
    logger.error('Health check error:', error);
    health.status = 'unhealthy';
  }

  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
});

// Detailed health check
router.get('/detailed', async (req, res) => {
  const detailed = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    services: {},
    system: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      platform: process.platform,
      nodeVersion: process.version
    }
  };

  // Add service checks with timing
  const serviceChecks = [
    { name: 'user-service', check: () => UserClient.listUsers(1, 1) },
    { name: 'order-service', check: () => OrderClient.listOrders(null, 1, 1) },
    { name: 'redis', check: () => redisClient.ping() }
  ];

  for (const service of serviceChecks) {
    const start = Date.now();
    try {
      await service.check();
      detailed.services[service.name] = {
        status: 'healthy',
        responseTime: Date.now() - start,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      detailed.services[service.name] = {
        status: 'unhealthy',
        error: error.message,
        responseTime: Date.now() - start,
        lastCheck: new Date().toISOString()
      };
      detailed.status = 'degraded';
    }
  }

  const statusCode = detailed.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(detailed);
});

module.exports = router;