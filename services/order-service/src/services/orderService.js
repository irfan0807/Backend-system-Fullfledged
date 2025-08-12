const { v4: uuidv4 } = require('uuid');
const UserClient = require('../clients/userClient');
const pubSub = require('../utils/pubSub');
const logger = require('../utils/logger');

class OrderService {
  static orders = new Map();

  static async createOrder(call, callback) {
    try {
      const { user_id, items } = call.request;

      if (!user_id || !items || items.length === 0) {
        return callback(null, {
          order: null,
          success: false,
          message: 'User ID and items are required'
        });
      }

      // Verify user exists via gRPC call
      const userExists = await UserClient.getUser(user_id);
      if (!userExists) {
        return callback(null, {
          order: null,
          success: false,
          message: 'User not found'
        });
      }

      // Calculate total
      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      const order = {
        id: uuidv4(),
        user_id,
        items: items.map(item => ({
          product_id: item.product_id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total,
        status: 'PENDING',
        created_at: Date.now(),
        updated_at: Date.now()
      };

      this.orders.set(order.id, order);

      // Publish order creation event
      await pubSub.publishOrderEvent('order.created', order);

      logger.info(`Order created: ${order.id} for user: ${user_id}`);

      callback(null, {
        order,
        success: true,
        message: 'Order created successfully'
      });

    } catch (error) {
      logger.error('Error creating order:', error);
      callback(null, {
        order: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getOrder(call, callback) {
    try {
      const { id } = call.request;

      if (!id) {
        return callback(null, {
          order: null,
          success: false,
          message: 'Order ID is required'
        });
      }

      const order = this.orders.get(id);
      if (!order) {
        return callback(null, {
          order: null,
          success: false,
          message: 'Order not found'
        });
      }

      callback(null, {
        order,
        success: true,
        message: 'Order retrieved successfully'
      });

    } catch (error) {
      logger.error('Error getting order:', error);
      callback(null, {
        order: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async updateOrderStatus(call, callback) {
    try {
      const { id, status } = call.request;

      if (!id || !status) {
        return callback(null, {
          order: null,
          success: false,
          message: 'Order ID and status are required'
        });
      }

      const order = this.orders.get(id);
      if (!order) {
        return callback(null, {
          order: null,
          success: false,
          message: 'Order not found'
        });
      }

      const oldStatus = order.status;
      order.status = status;
      order.updated_at = Date.now();

      this.orders.set(id, order);

      // Publish status update event
      await pubSub.publishOrderEvent('order.status_updated', {
        ...order,
        old_status: oldStatus
      });

      logger.info(`Order ${id} status updated from ${oldStatus} to ${status}`);

      callback(null, {
        order,
        success: true,
        message: 'Order status updated successfully'
      });

    } catch (error) {
      logger.error('Error updating order status:', error);
      callback(null, {
        order: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async listOrders(call, callback) {
    try {
      const { user_id, page = 1, limit = 10 } = call.request;

      let userOrders = Array.from(this.orders.values());
      
      if (user_id) {
        userOrders = userOrders.filter(order => order.user_id === user_id);
      }

      const total = userOrders.length;
      const startIndex = (page - 1) * limit;
      const paginatedOrders = userOrders.slice(startIndex, startIndex + limit);

      callback(null, {
        orders: paginatedOrders,
        total,
        page,
        limit
      });

    } catch (error) {
      logger.error('Error listing orders:', error);
      callback(null, {
        orders: [],
        total: 0,
        page: 1,
        limit: 10
      });
    }
  }
}

module.exports = OrderService;