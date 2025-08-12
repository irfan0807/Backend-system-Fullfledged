const kafka = require('./kafka');
const rabbitmq = require('./rabbitmq');
const logger = require('./logger');

class PubSub {
  static async publishUserEvent(eventType, userData) {
    const event = {
      eventType,
      timestamp: Date.now(),
      data: userData,
      service: 'user-service'
    };

    try {
      // Publish to Kafka for analytics
      await kafka.publishEvent('user-events', event);
      logger.info(`Published to Kafka: ${eventType}`, { userId: userData.id });

      // Publish to RabbitMQ for notifications
      if (eventType === 'user.created') {
        await rabbitmq.publishNotification('user-notifications', {
          type: 'welcome',
          userId: userData.id,
          email: userData.email,
          name: userData.name
        });
        logger.info(`Published welcome notification: ${userData.id}`);
      }

    } catch (error) {
      logger.error('Error publishing user event:', error);
    }
  }
}

module.exports = PubSub;