const AnalyticsConsumer = require('./services/analyticsConsumer');
const logger = require('./utils/logger');

async function startService() {
  try {
    logger.info('Starting Analytics Service...');
    await AnalyticsConsumer.start();
    logger.info('Analytics Service started successfully');
  } catch (error) {
    logger.error('Failed to start Analytics Service:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await AnalyticsConsumer.stop();
  process.exit(0);
});

startService();