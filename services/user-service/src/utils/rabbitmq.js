const amqp = require('amqplib');
const logger = require('./logger');

class RabbitMQUtil {
  static connection = null;
  static channel = null;

  static async init() {
    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://admin:admin@localhost:5672';
      this.connection = await amqp.connect(rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      // Declare exchange and queues
      await this.channel.assertExchange('notifications', 'topic', { durable: true });
      
      logger.info('RabbitMQ connection established');
    } catch (error) {
      logger.error('Failed to connect to RabbitMQ:', error);
      setTimeout(() => this.init(), 5000); // Retry after 5 seconds
    }
  }

  static async publishNotification(routingKey, message) {
    try {
      if (!this.channel) {
        await this.init();
      }

      const messageBuffer = Buffer.from(JSON.stringify(message));
      
      this.channel.publish('notifications', routingKey, messageBuffer, {
        persistent: true,
        timestamp: Date.now()
      });

      logger.info(`Published notification to ${routingKey}`);
    } catch (error) {
      logger.error('Failed to publish notification:', error);
      throw error;
    }
  }

  static async disconnect() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      logger.info('RabbitMQ connection closed');
    } catch (error) {
      logger.error('Error closing RabbitMQ connection:', error);
    }
  }
}

// Initialize on startup
RabbitMQUtil.init();

// Graceful shutdown
process.on('SIGINT', async () => {
  await RabbitMQUtil.disconnect();
});

module.exports = RabbitMQUtil;