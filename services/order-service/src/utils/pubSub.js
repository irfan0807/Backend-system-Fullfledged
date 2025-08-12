const kafka = require('./kafka');
const rabbitmq = require('./rabbitmq');
const logger = require('./logger');

class PubSub {
  static async publishOrderEvent(eventType, orderData) {
    const event = {
      eventType,
      timestamp: Date.now(),
      data: orderData,
      service: 'order-service'
    };

    try {
      // Publish to Kafka for analytics
      await kafka.publishEvent('order-events', event);
      logger.info(`Published to Kafka: ${eventType}`, { orderId: orderData.id });

      // Publish to RabbitMQ for notifications
      if (eventType === 'order.created') {
        await rabbitmq.publishNotification('order-notifications', {
          type: 'order_confirmation',
          orderId: orderData.id,
          userId: orderData.user_id,
          total: orderData.total
        });
      } else if (eventType === 'order.status_updated') {
        await rabbitmq.publishNotification('order-notifications', {
          type: 'status_update',
          orderId: orderData.id,
          userId: orderData.user_id,
          status: orderData.status,
          oldStatus: orderData.old_status
        });
      }

    } catch (error) {
      logger.error('Error publishing order event:', error);
    }
  }
}

module.exports = PubSub;