const amqp = require('amqplib');
const NotificationHandler = require('./notificationHandler');
const logger = require('../utils/logger');

class NotificationConsumer {
  static connection = null;
  static channel = null;

  static async start() {
    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://admin:admin@localhost:5672';
      this.connection = await amqp.connect(rabbitmqUrl);
      this.channel = await this.connection.createChannel();

      // Setup exchange and queues
      await this.setupQueues();
      
      // Start consuming
      await this.consumeUserNotifications();
      await this.consumeOrderNotifications();

      logger.info('Notification Consumer started');

    } catch (error) {
      logger.error('Failed to start notification consumer:', error);
      setTimeout(() => this.start(), 5000);
    }
  }

  static async setupQueues() {
    // Declare exchange
    await this.channel.assertExchange('notifications', 'topic', { durable: true });

    // User notifications queue
    const userQueue = await this.channel.assertQueue('user_notifications', { 
      durable: true 
    });
    await this.channel.bindQueue(userQueue.queue, 'notifications', 'user-notifications');

    // Order notifications queue
    const orderQueue = await this.channel.assertQueue('order_notifications', { 
      durable: true 
    });
    await this.channel.bindQueue(orderQueue.queue, 'notifications', 'order-notifications');

    logger.info('Queues and bindings created');
  }

  static async consumeUserNotifications() {
    await this.channel.consume('user_notifications', async (message) => {
      if (!message) return;

      try {
        const notification = JSON.parse(message.content.toString());
        await NotificationHandler.handleUserNotification(notification);
        this.channel.ack(message);
      } catch (error) {
        logger.error('Error processing user notification:', error);
        this.channel.nack(message, false, false); // Dead letter
      }
    });

    logger.info('Started consuming user notifications');
  }

  static async consumeOrderNotifications() {
    await this.channel.consume('order_notifications', async (message) => {
      if (!message) return;

      try {
        const notification = JSON.parse(message.content.toString());
        await NotificationHandler.handleOrderNotification(notification);
        this.channel.ack(message);
      } catch (error) {
        logger.error('Error processing order notification:', error);
        this.channel.nack(message, false, false); // Dead letter
      }
    });

    logger.info('Started consuming order notifications');
  }

  static async stop() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      logger.info('Notification Consumer stopped');
    } catch (error) {
      logger.error('Error stopping notification consumer:', error);
    }
  }
}

module.exports = NotificationConsumer;