const NotificationConsumer = require('./services/notificationConsumer');
const logger = require('./utils/logger');

async function startService() {
  try {
    logger.info('Starting Notification Service...');
    await NotificationConsumer.start();
    logger.info('Notification Service started successfully');
  } catch (error) {
    logger.error('Failed to start Notification Service:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await NotificationConsumer.stop();
  process.exit(0);
});

startService();