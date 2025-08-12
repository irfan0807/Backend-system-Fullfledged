const { Kafka } = require('kafkajs');
const logger = require('./logger');

const kafka = new Kafka({
  clientId: 'user-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  retry: {
    initialRetryTime: 300,
    retries: 8
  }
});

const producer = kafka.producer();

class KafkaUtil {
  static async init() {
    try {
      await producer.connect();
      logger.info('Kafka producer connected');
    } catch (error) {
      logger.error('Failed to connect Kafka producer:', error);
    }
  }

  static async publishEvent(topic, event) {
    try {
      await producer.send({
        topic,
        messages: [
          {
            key: event.data.id || 'unknown',
            value: JSON.stringify(event),
            timestamp: Date.now().toString()
          }
        ]
      });
    } catch (error) {
      logger.error(`Failed to publish to Kafka topic ${topic}:`, error);
      throw error;
    }
  }

  static async disconnect() {
    try {
      await producer.disconnect();
      logger.info('Kafka producer disconnected');
    } catch (error) {
      logger.error('Error disconnecting Kafka producer:', error);
    }
  }
}

// Initialize on startup
KafkaUtil.init();

// Graceful shutdown
process.on('SIGINT', async () => {
  await KafkaUtil.disconnect();
});

module.exports = KafkaUtil;