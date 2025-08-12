const logger = require('../utils/logger');

class AnalyticsProcessor {
  static userStats = {
    totalUsers: 0,
    usersCreatedToday: 0,
    usersUpdatedToday: 0,
    usersDeletedToday: 0
  };

  static orderStats = {
    totalOrders: 0,
    ordersCreatedToday: 0,
    totalRevenue: 0,
    revenueToday: 0,
    statusUpdatesToday: 0
  };

  static async processEvent(topic, event) {
    logger.info(`Processing analytics event from ${topic}:`, {
      eventType: event.eventType,
      service: event.service,
      timestamp: event.timestamp
    });

    if (topic === 'user-events') {
      await this.processUserEvent(event);
    } else if (topic === 'order-events') {
      await this.processOrderEvent(event);
    }

    // Log current stats
    this.logCurrentStats();
  }

  static async processUserEvent(event) {
    const today = new Date().toDateString();
    const eventDate = new Date(event.timestamp).toDateString();

    switch (event.eventType) {
      case 'user.created':
        this.userStats.totalUsers++;
        if (eventDate === today) {
          this.userStats.usersCreatedToday++;
        }
        logger.info(`📊 User created analytics: Total users: ${this.userStats.totalUsers}`);
        break;

      case 'user.updated':
        if (eventDate === today) {
          this.userStats.usersUpdatedToday++;
        }
        logger.info(`📊 User updated analytics: Updates today: ${this.userStats.usersUpdatedToday}`);
        break;

      case 'user.deleted':
        this.userStats.totalUsers = Math.max(0, this.userStats.totalUsers - 1);
        if (eventDate === today) {
          this.userStats.usersDeletedToday++;
        }
        logger.info(`📊 User deleted analytics: Total users: ${this.userStats.totalUsers}`);
        break;
    }
  }

  static async processOrderEvent(event) {
    const today = new Date().toDateString();
    const eventDate = new Date(event.timestamp).toDateString();

    switch (event.eventType) {
      case 'order.created':
        this.orderStats.totalOrders++;
        this.orderStats.totalRevenue += event.data.total;
        
        if (eventDate === today) {
          this.orderStats.ordersCreatedToday++;
          this.orderStats.revenueToday += event.data.total;
        }
        
        logger.info(`📊 Order created analytics:`, {
          totalOrders: this.orderStats.totalOrders,
          totalRevenue: this.orderStats.totalRevenue.toFixed(2),
          orderId: event.data.id
        });
        break;

      case 'order.status_updated':
        if (eventDate === today) {
          this.orderStats.statusUpdatesToday++;
        }
        
        logger.info(`📊 Order status update analytics:`, {
          orderId: event.data.id,
          from: event.data.old_status,
          to: event.data.status,
          statusUpdatesToday: this.orderStats.statusUpdatesToday
        });
        break;
    }
  }

  static logCurrentStats() {
    logger.info('📈 Current Analytics Summary:', {
      users: this.userStats,
      orders: this.orderStats,
      timestamp: new Date().toISOString()
    });
  }

  static getStats() {
    return {
      users: this.userStats,
      orders: this.orderStats,
      lastUpdated: new Date().toISOString()
    };
  }
}

module.exports = AnalyticsProcessor;