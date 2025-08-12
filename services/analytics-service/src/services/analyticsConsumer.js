const { Kafka } = require('kafkajs');
const AnalyticsProcessor = require('./analyticsProcessor');
const logger = require('../utils/logger');

class AnalyticsConsumer {
  static kafka = null;
  static consumer = null;

  static async start() {
    try {
      this.kafka = new Kafka({
        clientId: 'analytics-service',
        brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
        retry: {
          initialRetryTime: 300,
          retries: 8
        }
      });

      this.consumer = this.kafka.consumer({ 
        groupId: 'analytics-group',
        sessionTimeout: 30000,
        heartbeatInterval: 3000
      });

      await this.consumer.connect();

      // Subscribe to topics
      await this.consumer.subscribe({ 
        topics: ['user-events', 'order-events'], 
        fromBeginning: true 
      });

      // Start consuming
      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const event = JSON.parse(message.value.toString());
            await AnalyticsProcessor.processEvent(topic, event);
          } catch (error) {
            logger.error('Error processing message:', error, {
              topic,
              partition,
              offset: message.offset
            });
          }
        }
      });

      logger.info('Analytics Consumer started and subscribed to topics');

    } catch (error) {
      logger.error('Failed to start analytics consumer:', error);
      setTimeout(() => this.start(), 5000);
    }
  }

  static async stop() {
    try {
      if (this.consumer) {
        await this.consumer.disconnect();
      }
      logger.info('Analytics Consumer stopped');
    } catch (error) {
      logger.error('Error stopping analytics consumer:', error);
    }
  }
}

module.exports = AnalyticsConsumer;